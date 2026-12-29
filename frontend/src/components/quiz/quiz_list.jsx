import { useState, useEffect } from 'react';
import { getQuizzes, createQuiz, deleteQuiz } from '../../api';
import { QUIZ_DEPTHS, DEFAULT_DEPTH_INDEX } from './quiz_utils';

// The quizzes in a topic: click one to select it, ✕ to delete it, and a form to create a new one.
export default function QuizList({ topic, onSelect }) {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newName, setNewName] = useState("");
  const [includeWiki, setIncludeWiki] = useState(false);
  const [wikiQuery, setWikiQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [depthIndex, setDepthIndex] = useState(DEFAULT_DEPTH_INDEX);   // position on the depth slider
  const depth = QUIZ_DEPTHS[depthIndex];

  // load quizzes whenever the topic changes
  useEffect(() => {
    if (!topic) return;
    getQuizzes(topic.id)
      .then(setQuizzes)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [topic?.id]);

  //for adding a new quiz to the topic (slow: the backend writes the questions with the LLM)
  async function handleAdd(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    setError("");
    setCreating(true);
    try {
      const created = await createQuiz(topic.id, newName.trim(), {
        includeWikipedia: includeWiki,
        wikiQuery: wikiQuery.trim(),
        depth: depth.value,
      });
      // createQuiz returns the full quiz; the list only needs the summary shape
      setQuizzes((prev) => [...prev, { id: created.id, name: created.name, num_questions: created.questions.length }]);
      setNewName("");
      setWikiQuery("");
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  }

  //for deleting a quiz (and its questions and attempts) from the topic
  async function handleDelete(q) {
    if (!window.confirm(`Delete "${q.name}" and all its attempts?`)) return;
    setError("");
    try {
      await deleteQuiz(q.id);
      setQuizzes((prev) => prev.filter((x) => x.id !== q.id));   // remove from the list without refetching
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h2 className="text-2xl text-orange-400">Quizzes on {topic.name}</h2>
      <div className="border border-amber-500 rounded max-w-xl p-3 flex flex-col gap-2">
        <ul>
          {loading && <li className="text-orange-200">Loading quizzes...</li>}
          {!loading && quizzes.length === 0 && (
            <li className="text-orange-200">No quizzes yet. Add your first one below.</li>
          )}
          {quizzes.map((q) => (
            <li key={q.id} className="flex items-center gap-1">
              <button
                onClick={() => onSelect(q)}
                className="flex-1 flex justify-between text-left px-3 py-2 rounded text-orange-200 hover:bg-amber-950/50 hover:cursor-pointer"
              >
                <span>{q.name}</span>
                <span className="text-orange-200/60 text-sm">{q.num_questions} questions</span>
              </button>
              <button
                onClick={() => handleDelete(q)}
                aria-label={`Delete ${q.name}`}
                className="px-3 py-2 rounded text-orange-200 hover:bg-red-900/60 hover:text-red-300"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>

        <form onSubmit={handleAdd} className="flex flex-wrap gap-2 pt-2 border-t border-amber-700">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New quiz name"
            className="flex-1 p-2 rounded bg-black text-white"
          />
          <button
            disabled={!newName.trim() || creating}
            className="p-2 rounded bg-orange-500 font-bold disabled:opacity-50 enabled:hover:cursor-pointer"
          >
            {creating ? "Creating..." : "Create Quiz"}
          </button>
          {/* depth slider: 3 stops, each mapped to a preset on the server */}
          <div className="w-full flex flex-col gap-1">
            <label htmlFor="quiz-depth" className="flex justify-between text-orange-200">
              <span>Depth</span>
              <span className="font-bold text-orange-400">{depth.label}</span>
            </label>
            <input
              id="quiz-depth"
              type="range"
              min={0}
              max={QUIZ_DEPTHS.length - 1}
              step={1}
              value={depthIndex}
              onChange={(e) => setDepthIndex(Number(e.target.value))}
              aria-valuetext={depth.label}
              className="accent-orange-500"
            />
            <div className="flex justify-between text-xs text-orange-200/60">
              {QUIZ_DEPTHS.map((d) => <span key={d.value}>{d.label}</span>)}
            </div>
            <p className="text-sm text-orange-200/80">{depth.hint}</p>
          </div>
          <label className="w-full flex items-center gap-2 text-orange-200">
            <input
              type="checkbox"
              checked={includeWiki}
              onChange={(e) => setIncludeWiki(e.target.checked)}
              className="accent-orange-500"
            />
            Include Wikipedia search
          </label>
          {includeWiki && (
            <input
              value={wikiQuery}
              onChange={(e) => setWikiQuery(e.target.value)}
              placeholder="Wikipedia search (optional, defaults to topic)"
              className="w-full p-2 rounded bg-black text-white border border-amber-600"
            />
          )}
        </form>
        {error && <p className="text-red-400 text-sm">{error}</p>}
      </div>
    </div>
  );
}
