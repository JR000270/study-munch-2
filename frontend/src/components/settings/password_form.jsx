import { useState } from 'react';
import { changePassword } from '../../api';

const inputClass = "p-2 rounded bg-black text-white border border-amber-800";

export default function PasswordForm() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const mismatch = confirm.length > 0 && next !== confirm;

  function reset() {
    setCurrent(""); setNext(""); setConfirm(""); setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    // The backend enforces these too; checking here just gives instant feedback.
    if (next.length < 8) return setError("New password must be at least 8 characters.");
    if (next !== confirm) return setError("The new passwords don't match.");
    setLoading(true);
    try {
      await changePassword(current, next);
      reset();
      setOpen(false);
      setSaved(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="border border-amber-700 rounded p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xl text-orange-400">Password</h3>
        {!open && (
          <button onClick={() => { setOpen(true); setSaved(false); }}
            className="px-3 py-1 rounded bg-orange-500 font-bold hover:cursor-pointer">
            Change password
          </button>
        )}
      </div>

      {saved && <p className="text-green-400 text-sm">✓ Password changed. Use the new one next time you sign in.</p>}

      {open && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2 max-w-sm">
          <input className={inputClass} type="password" placeholder="Current password"
            value={current} onChange={(e) => setCurrent(e.target.value)}
            autoComplete="current-password" required />
          <input className={inputClass} type="password" placeholder="New password (8+ characters)"
            value={next} onChange={(e) => setNext(e.target.value)}
            autoComplete="new-password" required />
          <input className={inputClass} type="password" placeholder="Confirm new password"
            value={confirm} onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password" required />
          {mismatch && <p className="text-red-400 text-sm">Passwords don't match yet.</p>}

          <p className="text-sm text-amber-300 bg-amber-950/60 rounded p-2">
            Write your new password down somewhere secure, like a password manager.
            There's no email reset, so if you forget it you won't be able to get back in.
          </p>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <div className="flex gap-2">
            <button disabled={loading || mismatch}
              className="px-3 py-1 rounded bg-orange-500 font-bold disabled:opacity-50 hover:cursor-pointer">
              {loading ? "..." : "Save password"}
            </button>
            <button type="button" onClick={() => { reset(); setOpen(false); }}
              className="px-3 py-1 text-orange-300 underline hover:cursor-pointer">
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
