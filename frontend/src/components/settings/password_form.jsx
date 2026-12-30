import { useState } from 'react';
import { changePassword } from '../../api';

const inputClass = "munch-input";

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
    <section className="border border-line rounded-md bg-gum/50 p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-extrabold">Password</h3>
        {!open && (
          <button onClick={() => { setOpen(true); setSaved(false); }}
            className="munch-btn">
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
          {mismatch && <p className="text-red-300 text-sm">Passwords don't match yet.</p>}

          <p className="text-sm text-amber-300 bg-bubble/60 rounded p-2">
            Write your new password down somewhere secure, like a password manager.
            There's no email reset, so if you forget it you won't be able to get back in.
          </p>

          {error && <p className="text-red-300 text-sm">{error}</p>}

          <div className="flex gap-2">
            <button disabled={loading || mismatch}
              className="munch-btn">
              {loading ? "..." : "Save password"}
            </button>
            <button type="button" onClick={() => { reset(); setOpen(false); }}
              className="px-3 py-1 text-blush underline hover:cursor-pointer">
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
