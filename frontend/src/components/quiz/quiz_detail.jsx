import { useState, useEffect } from 'react';
import { getAttempts, deleteAttempt } from '../../api';
import { toPercent } from './quiz_utils';

// One selected quiz: its name and a Take button on one side, its past attempts on the other.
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
    <div>
      <button onClick={onBack} className="text-orange-400 underline mb-2 hover:cursor-pointer">Back to quizzes</button>

      <div className="border border-amber-500 rounded max-w-3xl p-4 flex flex-col md:flex-row gap-6">
        {/* left: the quiz itself */}
        <div className="flex flex-col gap-3 md:w-1/2">
          <h2 className="text-2xl text-orange-400">{quiz.name}</h2>
          <p className="text-orange-200">{quiz.num_questions} questions</p>
          <button onClick={onTake} className="self-start px-6 py-2 rounded bg-orange-500 font-bold hover:bg-orange-400 hover:cursor-pointer">
            Take
          </button>
        </div>

        {/* right: past attempts, newest first */}
        <div className="flex flex-col gap-2 md:w-1/2 md:border-l md:border-amber-700 md:pl-6">
          <h3 className="text-xl text-orange-400">Attempts</h3>
          <ul className="max-h-72 overflow-y-auto flex flex-col gap-1">
            {loading && <li className="text-orange-200">Loading attempts...</li>}
            {!loading && attempts.length === 0 && (
              <li className="text-orange-200">No attempts yet. Hit Take to start.</li>
            )}
            {attempts.map((a, i) => {
              const number = attempts.length - i;   // newest is listed first but has the highest number
              return (
                <li key={a.id} className="flex items-center gap-1">
                  <button
                    onClick={() => onOpenAttempt(a)}
                    className="flex-1 flex justify-between text-left px-3 py-2 rounded text-orange-200 hover:bg-amber-950/50 hover:cursor-pointer"
                  >
                    <span>
                      Attempt {number}{" "}
                      <span className="text-orange-200/60 text-sm">{new Date(a.created_at).toLocaleDateString()}</span>
                    </span>
                    <span className="font-bold text-orange-400">{toPercent(a.score, a.total)}%</span>
                  </button>
                  <button
                    onClick={() => handleDelete(a, number)}
                    aria-label={`Delete attempt ${number}`}
                    className="px-3 py-2 rounded text-orange-200 hover:bg-red-900/60 hover:text-red-300"
                  >
                    ✕
                  </button>
                </li>
              );
            })}
          </ul>
          {error && <p className="text-red-400 text-sm">{error}</p>}
        </div>
      </div>
    </div>
  );
}
