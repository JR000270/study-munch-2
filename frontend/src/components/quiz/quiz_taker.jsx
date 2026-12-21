import { useState } from 'react';
import QuestionCard, { QuestionNav } from './question_card';

// Taking a quiz. Answers live only in this component's state until Submit, so quitting
// leaves nothing behind in the database (an Attempt row is only created by submitting).
// quiz: { id, name, questions: [{ id, question, options: [{ id, text }] }] }
// onSubmit(answers) should return a promise; it's awaited so the button can show "Submitting...".
export default function QuizTaker({ quiz, onQuit, onSubmit }) {
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState({});      // { [questionId]: answerId }
  const [submitting, setSubmitting] = useState(false);

  const questions = quiz.questions;
  if (questions.length === 0) {
    return (
      <div>
        <p className="text-orange-200">This quiz has no questions.</p>
        <button onClick={onQuit} className="text-orange-400 underline hover:cursor-pointer">Back to quiz</button>
      </div>
    );
  }

  const question = questions[index];
  const allAnswered = questions.every((q) => chosen[q.id]);

  function handleQuit() {
    const started = Object.keys(chosen).length > 0;
    if (started && !window.confirm("Quit this quiz? Your answers won't be saved.")) return;
    onQuit();
  }

  async function handleSubmit() {
    if (!allAnswered) return;
    setSubmitting(true);
    try {
      const answers = Object.entries(chosen).map(([question_id, answer_id]) => ({ question_id, answer_id }));
      await onSubmit(answers);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="border border-amber-500 rounded max-w-2xl p-4 flex flex-col gap-4">
      <QuestionCard
        number={index + 1}
        total={questions.length}
        quizName={quiz.name}
        question={question.question}
        options={question.options.map((o) => ({
          ...o,
          state: chosen[question.id] === o.id ? "selected" : "idle",
        }))}
        onSelect={(answerId) => setChosen((prev) => ({ ...prev, [question.id]: answerId }))}
        actions={
          <button
            onClick={handleQuit}
            className="px-3 py-2 rounded text-orange-200 border border-amber-600 hover:bg-red-900/60 hover:text-red-300 hover:cursor-pointer"
          >
            Quit
          </button>
        }
      />

      <QuestionNav index={index} total={questions.length} onMove={(step) => setIndex(index + step)}>
        {/* grey until every question is answered, then orange with a glow */}
        <button
          disabled={!allAnswered || submitting}
          onClick={handleSubmit}
          className={`px-4 py-2 rounded font-bold transition-all ${
            allAnswered
              ? "bg-orange-500 text-black shadow-[0_0_16px_4px_rgba(249,115,22,0.7)] hover:bg-orange-400 hover:cursor-pointer"
              : "bg-neutral-700 text-neutral-400 cursor-not-allowed"
          }`}
        >
          {submitting ? "Submitting..." : "Submit"}
        </button>
      </QuestionNav>
    </div>
  );
}
