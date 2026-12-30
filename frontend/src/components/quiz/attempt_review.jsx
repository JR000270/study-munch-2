import { useState } from 'react';
import QuestionCard, { QuestionNav } from './question_card';
import { toPercent } from './quiz_utils';

// What an option looks like in review: what the user chose is always marked right/wrong,
// and the correct answer is only revealed when "Show me the answers" is on.
function reviewState(option, showAnswers) {
  if (option.chosen) return option.is_correct ? "correct" : "wrong";
  if (showAnswers && option.is_correct) return "reveal";
  return "idle";
}

// Read-only walk through a past attempt. Same look as taking the quiz, but options can't be clicked.
// attempt: the AttemptReviewOut from GET /attempts/{id}
export default function AttemptReview({ attempt, onBack, onRetake }) {
  const [index, setIndex] = useState(0);
  const [showAnswers, setShowAnswers] = useState(false);

  const questions = attempt.questions;
  const question = questions[index];
  const answered = question?.options.some((o) => o.chosen);

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-3">
      <button onClick={onBack} className="munch-link self-start">Back to quiz</button>
      <p>
        Reviewing attempt from {new Date(attempt.created_at).toLocaleDateString()}: {" "}
        <span className="font-extrabold">{toPercent(attempt.score, attempt.total)}%</span>
        {" "}({attempt.score}/{attempt.total})
      </p>

      <div className="flex flex-col gap-6">
        {!question && <p>This quiz has no questions.</p>}
        {question && (
          <>
            <QuestionCard
              number={index + 1}
              total={questions.length}
              quizName={attempt.quiz_name}
              question={question.question}
              options={question.options.map((o) => ({ ...o, state: reviewState(o, showAnswers) }))}
              actions={
                <>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showAnswers}
                      onChange={(e) => setShowAnswers(e.target.checked)}
                      className="size-5 accent-skin"
                    />
                    Show me the answers
                  </label>
                  <button onClick={onRetake} className="munch-btn">
                    Retake
                  </button>
                </>
              }
            >
              {/* per-question result */}
              {!answered && <p>You left this one blank.</p>}
              {answered && (question.is_correct
                ? <p className="text-green-300 font-semibold">Correct</p>
                : <p className="text-red-300 font-semibold">Incorrect</p>)}
            </QuestionCard>

            <QuestionNav index={index} total={questions.length} onMove={(step) => setIndex(index + step)} />
          </>
        )}
      </div>
    </div>
  );
}
