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
    <div>
      <button onClick={onBack} className="text-orange-400 underline mb-2 hover:cursor-pointer">Back to quiz</button>
      <p className="text-orange-200 mb-2">
        Reviewing attempt from {new Date(attempt.created_at).toLocaleDateString()}: {" "}
        <span className="text-orange-400 font-bold">{toPercent(attempt.score, attempt.total)}%</span>
        {" "}({attempt.score}/{attempt.total})
      </p>

      <div className="border border-amber-500 rounded max-w-2xl p-4 flex flex-col gap-4">
        {!question && <p className="text-orange-200">This quiz has no questions.</p>}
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
                  <label className="flex items-center gap-2 text-orange-200 hover:cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showAnswers}
                      onChange={(e) => setShowAnswers(e.target.checked)}
                      className="accent-orange-500"
                    />
                    Show me the answers
                  </label>
                  <button onClick={onRetake} className="px-3 py-2 rounded bg-orange-500 font-bold hover:cursor-pointer">
                    Retake
                  </button>
                </>
              }
            >
              {/* per-question result */}
              {!answered && <p className="text-orange-200">You left this one blank.</p>}
              {answered && (question.is_correct
                ? <p className="text-green-400 font-semibold">Correct</p>
                : <p className="text-red-400 font-semibold">Incorrect</p>)}
            </QuestionCard>

            <QuestionNav index={index} total={questions.length} onMove={(step) => setIndex(index + step)} />
          </>
        )}
      </div>
    </div>
  );
}
