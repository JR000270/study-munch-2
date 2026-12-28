import { useState } from 'react';
import { deleteAccount } from '../../api';

const PHRASE = "DELETE ACCOUNT";

export default function DeleteAccount({ onDeleted }) {
  const [open, setOpen] = useState(false);
  const [phrase, setPhrase] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const ready = phrase === PHRASE && password.length > 0;

  function close() {
    setOpen(false); setPhrase(""); setPassword(""); setError("");
  }

  async function handleDelete(e) {
    e.preventDefault();
    if (!ready) return;
    setError("");
    setLoading(true);
    try {
      await deleteAccount(password);
      onDeleted();          // clears the token and goes to the welcome page
    } catch (err) {
      setError(err.message);
      setLoading(false);    // only on failure: on success this component is gone
    }
  }

  return (
    <section className="border border-red-900 rounded p-4 flex flex-col gap-2">
      <h3 className="text-xl text-red-400">Danger zone</h3>
      <p className="text-orange-200 text-sm">
        Deleting your account permanently removes your topics, files, chats, quizzes,
       and flashcards. This can't be undone.
      </p>
      <button onClick={() => setOpen(true)}
        className="self-start px-3 py-1 rounded bg-red-700 text-white font-bold hover:bg-red-600 hover:cursor-pointer">
        Delete account
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
          onClick={close}>
          {/* stopPropagation so clicks inside the dialog don't count as "click outside to close" */}
          <form onSubmit={handleDelete} onClick={(e) => e.stopPropagation()}
            role="dialog" aria-modal="true" aria-labelledby="delete-title"
            className="w-full max-w-md flex flex-col gap-3 bg-amber-950 border border-red-800 p-6 rounded-xl">
            <h4 id="delete-title" className="text-2xl text-red-400 font-bold">Delete your account?</h4>
            <p className="text-orange-200 text-sm">
              Everything you've made in Study Munch will be erased. To confirm,
              type <span className="font-mono font-bold text-red-300">{PHRASE}</span> and enter your password.
            </p>
            <input className="p-2 rounded bg-black text-white font-mono" placeholder={PHRASE}
              value={phrase} onChange={(e) => setPhrase(e.target.value)}
              autoComplete="off" autoFocus />
            <input className="p-2 rounded bg-black text-white" type="password" placeholder="Password"
              value={password} onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password" />

            {error && <p className="text-red-400 text-sm">{error}</p>}

            <div className="flex gap-2 justify-end">
              <button type="button" onClick={close}
                className="px-3 py-1 text-orange-300 underline hover:cursor-pointer">
                Cancel
              </button>
              <button disabled={!ready || loading}
                className="px-3 py-1 rounded bg-red-700 text-white font-bold disabled:opacity-40 hover:cursor-pointer disabled:cursor-not-allowed">
                {loading ? "Deleting..." : "Permanently delete"}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
