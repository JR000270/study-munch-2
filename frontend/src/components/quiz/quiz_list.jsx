import { useState, useEffect } from 'react';
import { getQuizzes, createQuiz, deleteQuiz } from '../../api';
import { QUIZ_DEPTHS, DEFAULT_DEPTH_INDEX } from './quiz_utils';
import ItemRow from '../item_row';
import WikiFields from '../wiki_fields';

// The quizzes in a topic: click one to select it, ✕ to delete it, and a form to create a new one.
export default function QuizList({ topic, onSelect }) {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newName, setNewName] = useState("");
  const [includeWiki, setIncludeWiki] = useState(false);
  const [wikiQuery, setWikiQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [depthIndex, setDepthIndex] = useState(DEFAULT_DEPTH_INDEX);   // which of the three depths is picked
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
    <div className="max-w-3xl mx-auto flex flex-col gap-5">
      <h1 className="font-display text-3xl">Quizzes</h1>
      {loading && <p>Loading quizzes...</p>}
      {!loading && quizzes.length === 0 && <p className="text-lg">No quizzes yet. Cook up your first one below.</p>}
      <ul>
        {quizzes.map((q) => (
          <ItemRow key={q.id} name={q.name} meta={`${q.num_questions} questions`}
            onOpen={() => onSelect(q)} onDelete={() => handleDelete(q)} />
        ))}
      </ul>

      <form onSubmit={handleAdd} className="flex flex-col gap-4">
        <h2 className="text-xl font-extrabold">Cook up a new quiz</h2>
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          aria-label="Quiz name"
          placeholder="Quiz name"
          className="munch-input"
        />

        {/* depth: 3 choices, each mapped to a preset on the server */}
        <fieldset>
          <legend className="pb-2 font-semibold">How big a bite?</legend>
          <div className="grid grid-cols-3 gap-2.5">
            {QUIZ_DEPTHS.map((d, i) => {
              const on = i === depthIndex;
              return (
                <button key={d.value} type="button" aria-pressed={on} onClick={() => setDepthIndex(i)}
                  className={`flex flex-col sm:flex-row items-center gap-3 p-3 border-2 rounded-md font-semibold cursor-pointer ${
                    on ? "border-cream bg-cream text-ink" : "border-ember hover:bg-bubble"
                  }`}>
                  <svg viewBox="0 0 60 60" aria-hidden="true" className="size-11"><path d={d.shape} className="fill-skin" /></svg>
                  {d.label}
                </button>
              );
            })}
          </div>
          <p className="pt-2 text-blush">{depth.hint}</p>
        </fieldset>

        <WikiFields include={includeWiki} onInclude={setIncludeWiki} query={wikiQuery} onQuery={setWikiQuery} />
        <button disabled={!newName.trim() || creating} className="munch-btn self-start">
          {creating ? "Creating..." : "Create quiz"}
        </button>
      </form>
      {error && <p role="alert" className="text-red-300">{error}</p>}
    </div>
  );
}
