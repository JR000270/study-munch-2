import math
import random
from dataclasses import dataclass

import tiktoken
from dotenv import load_dotenv
from pydantic import BaseModel, Field
from llama_index.core.prompts import PromptTemplate
from llama_index.llms.openai import OpenAI

from tools.passages import Passage, format_passages

load_dotenv("keys.env")

NUM_OPTIONS = 4                 # 1 correct + 3 wrong
QUESTIONS_PER_PASSAGE = 1       # MCQs cost more to write well than flashcards, so fewer per passage
MIN_QUESTIONS = 3
BATCH_SIZE = 12                 # passages per LLM call; bigger calls get repetitive, so deep quizzes are split up


# ---------- Depth: how much of the source material a quiz reads ----------
@dataclass(frozen=True)
class QuizDepth:
    sample_fraction: float       # share of each source's chunks to read
    max_chunks_per_source: int   # but never more than this from one source
    max_passages: int            # total passages across all sources (and Wikipedia)
    max_questions: int

# "standard" matches the original numbers, so it behaves exactly like quizzes did before depth existed.
# Deeper quizzes read more passages, so they cost noticeably more of the user's monthly token budget.
DEPTHS = {
    "quick":    QuizDepth(sample_fraction=0.25, max_chunks_per_source=4,  max_passages=10, max_questions=10),
    "standard": QuizDepth(sample_fraction=0.5,  max_chunks_per_source=8,  max_passages=24, max_questions=20),
    "deep":     QuizDepth(sample_fraction=0.75, max_chunks_per_source=40, max_passages=48, max_questions=40),
}


def plan_question_count(num_passages: int, requested: int | None = None,
                        max_questions: int = DEPTHS["standard"].max_questions) -> int:
    """Use the user's requested count if given, otherwise scale with content, always clamped."""
    n = requested if requested is not None else num_passages * QUESTIONS_PER_PASSAGE
    return max(MIN_QUESTIONS, min(max_questions, n))


# ---------- The contract with the LLM ----------
class QuestionDraft(BaseModel):
    question: str = Field(description="The question. Tests one idea, under 30 words.")
    correct_answer: str = Field(description="The one correct answer, stated directly by the passage.")
    wrong_answers: list[str] = Field(
        description="Exactly 3 wrong answers. Each must be plausible to someone who hasn't "
                    "studied, about the same length and style as the correct answer, and clearly "
                    "wrong according to the passage."
    )
    passage: int = Field(description="The number of the passage this question is based on.")


class QuizDraft(BaseModel):
    questions: list[QuestionDraft]


QUIZ_PROMPT = PromptTemplate(
    """You are writing a multiple-choice quiz from the numbered passages below.

Rules:
- Write {num_questions} questions, spread across the passages rather than taken from just one.
- Each question tests ONE fact or idea that its passage states directly. Do not add outside knowledge.
- Prefer understanding (causes, definitions, relationships, key dates) over trivia.
- Wrong answers should be believable: use related terms, nearby dates, or other names from the
  passages. Never use "All of the above", "None of the above", or joke answers.
- The question wording must not give away the answer.
- Ignore citation markers like [12], page furniture, and navigation text.
- No two questions should test the same fact.
- Set `passage` to the number of the passage each question comes from.
- Keep the correct answer short (under 12 words). Write wrong answers with the same length,
  grammatical form, and level of detail as the correct answer.
- Never use words like "only", "always", or "never" in wrong answers unless the correct
  answer uses them too. They make wrong answers easy to spot.

Passages:
{passages}
"""
)


# ---------- What the rest of the app gets back ----------
@dataclass
class GeneratedQuestion:
    question: str
    options: list[str]  #shuffled answer choices
    correct_index: int  #which one is right
    source_label: str   #to know where it came from


def plan_batches(passages: list[Passage], num_questions: int) -> list[tuple[list[Passage], int]]:
    """Split passages into even groups of at most BATCH_SIZE, each with its share of the questions."""
    num_batches = max(1, math.ceil(len(passages) / BATCH_SIZE))
    size = math.ceil(len(passages) / num_batches)   # even sizes: 30 passages -> 10/10/10, not 12/12/6
    batches = [passages[i:i + size] for i in range(0, len(passages), size)]
    # round each share up so the total never falls short; generate_quiz trims the extra
    return [(b, math.ceil(num_questions * len(b) / len(passages))) for b in batches]


# Rough cost of a quiz BEFORE making it, so we can refuse one the user can't afford.
# structured_predict also sends the JSON schema, and each question comes back as ~100 tokens of JSON.
SCHEMA_OVERHEAD_TOKENS = 300
OUTPUT_TOKENS_PER_QUESTION = 100

def estimate_quiz_tokens(passages: list[Passage], num_questions: int) -> int:
    enc = tiktoken.get_encoding("o200k_base")   # same tokenizer as the usage counter
    prompt_tokens = sum(
        len(enc.encode(QUIZ_PROMPT.format(num_questions=n, passages=format_passages(batch))))
        + SCHEMA_OVERHEAD_TOKENS
        for batch, n in plan_batches(passages, num_questions)
    )
    return prompt_tokens + num_questions * OUTPUT_TOKENS_PER_QUESTION


def generate_quiz(passages: list[Passage], num_questions: int, callback_manager = None) -> list[GeneratedQuestion]:
    if not passages:
        raise ValueError("No content to make a quiz from")

    llm = OpenAI(model="gpt-4.1", callback_manager=callback_manager, temperature=0.3)
    questions, seen_questions = [], set()   # seen is shared so batches can't repeat each other
    for batch, n in plan_batches(passages, num_questions):
        questions += _generate_batch(llm, batch, n, seen_questions)
    return questions[:num_questions]


def _generate_batch(llm: OpenAI, passages: list[Passage], num_questions: int,
                    seen_questions: set[str]) -> list[GeneratedQuestion]:
    """One LLM call for one group of passages. `passage` numbers in the reply are local to this group."""
    draft = llm.structured_predict(
        QuizDraft,
        QUIZ_PROMPT,
        num_questions=num_questions,
        passages=format_passages(passages),
    )

    questions = []
    for d in draft.questions:
        text = d.question.strip()
        correct = d.correct_answer.strip()
        if not text or not correct:
            continue
        if not 1 <= d.passage <= len(passages):
            continue
        if text.lower() in seen_questions:
            continue

        # Keep only wrong answers that are non-empty and not duplicates (of each other or the correct one)
        used = {correct.lower()}
        wrong = []
        for w in d.wrong_answers:
            w = w.strip()
            if w and w.lower() not in used:
                used.add(w.lower())
                wrong.append(w)
        if len(wrong) < NUM_OPTIONS - 1:
            continue   # not enough real options, so drop it rather than ship a 2-option question

        options = [correct] + wrong[: NUM_OPTIONS - 1]
        random.shuffle(options)

        seen_questions.add(text.lower())
        questions.append(GeneratedQuestion(
            question=text,
            options=options,
            correct_index=options.index(correct),   # safe: options are unique after the filter above
            source_label=passages[d.passage - 1].label,
        ))
    return questions[:num_questions]
