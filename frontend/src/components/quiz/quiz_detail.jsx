import { useState, useEffect } from 'react';
import { getAttempts, deleteAttempt } from '../../api';
import { toPercent } from './quiz_utils';
import Teeth from './teeth';

// One selected quiz: its name and a Take button, with its past attempts underneath.
// Attempts load on mount, so coming back here after submitting shows the new attempt automatically.
export default function QuizDetail({ quiz, onBack, onTake, onOpenAttempt }) {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // load the attempts whenever a different quiz is selected
  useEffect(() => {
    getAttempts(quiz.id)
      .then(setAttempts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [quiz.id]);

  //for deleting one attempt (and its chosen answers)
  async function handleDelete(a, number) {
    if (!window.confirm(`Delete attempt ${number}?`)) return;
    setError("");
    try {
      await deleteAttempt(a.id);
      setAttempts((prev) => prev.filter((x) => x.id !== a.id));   // remove from the list without refetching
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-3">
      <button onClick={onBack} className="munch-link self-start">Back to quizzes</button>

      <div className="flex flex-col gap-6 p-5 sm:p-7 bg-cream text-ink">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold break-words">{quiz.name}</h1>
            <p>{quiz.num_questions} questions</p>
          </div>
          <button onClick={onTake} className="munch-btn">Take quiz</button>
        </div>

        {/* past attempts, newest first */}
        <div>
          <h2 className="text-lg font-extrabold">Attempts</h2>
          {loading && <p>Loading attempts...</p>}
          {!loading && attempts.length === 0 && <p>No attempts yet. Take the quiz to start.</p>}
          <ul className="flex flex-col">
            {attempts.map((a, i) => {
              const number = attempts.length - i;   // newest is listed first but has the highest number
              return (
                <li key={a.id} className="flex items-center gap-1 -mx-3">
                  <button onClick={() => onOpenAttempt(a)}
                    className="flex-1 min-w-0 flex flex-wrap items-center gap-x-5 gap-y-1 px-3 py-2.5 rounded-md text-left hover:bg-[#ffc387] cursor-pointer">
                    <span className="w-24 shrink-0 font-semibold">
                      Attempt {number}
                      <span className="block text-sm font-normal">{new Date(a.created_at).toLocaleDateString()}</span>
                    </span>
                    {/* one tooth per question: as many filled in as were correct */}
                    <Teeth dark flags={Array.from({ length: a.total }, (_, n) => n < a.score)}
                      className="order-last sm:order-none flex-1 basis-full sm:basis-0 min-w-0 h-7" />
                    <span className="ml-auto font-extrabold">{toPercent(a.score, a.total)}%</span>
                  </button>
                  <button
                    onClick={() => handleDelete(a, number)}
                    aria-label={`Delete attempt ${number}`}
                    className="size-11 shrink-0 rounded-md hover:bg-red-900 hover:text-white cursor-pointer"
                  >
                    ✕
                  </button>
                </li>
              );
            })}
          </ul>
          {error && <p role="alert" className="text-red-800">{error}</p>}
        </div>
      </div>
    </div>
  );
}
