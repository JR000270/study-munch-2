import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

// The Muncher's face on the home page: account links, the headline, the add-topic box and his eye.
export default function HomeFace({ user, onAddTopic, onSignOut }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);

  async function handleAdd(e) {
    e.preventDefault();
    if (!name.trim() || adding) return;
    setError("");
    setAdding(true);
    try {
      await onAddTopic(name.trim());
      setName("");
    } catch (err) {
      setError(err.message);
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="h-full flex flex-col justify-between gap-3">
      <div className="flex items-start sm:items-center justify-between gap-4 whitespace-nowrap">
        <span className="font-display text-xl sm:text-2xl">Study Munch</span>
        <span className="flex flex-col items-end sm:flex-row gap-x-4 min-w-0 text-sm sm:text-base">
          <span className="max-w-full truncate">
            Welcome back, <Link to="/user" className="underline">{user.username}</Link>
          </span>
          <button onClick={onSignOut} className="underline cursor-pointer">Sign out</button>
        </span>
      </div>

      <div className="flex items-end justify-between gap-8">
        <div className="flex-1 min-w-0 max-w-[700px] flex flex-col gap-4">
          <h1 className="font-display text-[clamp(26px,4vw,58px)] leading-[1.08] text-balance">
            What are we munching on?
          </h1>
          <form onSubmit={handleAdd} className="flex gap-2 max-w-[600px] p-1.5 bg-white border-4 border-[#231413]">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-label="New topic"
              placeholder="Feed me a new topic"
              className="framed-input flex-1 min-w-0 h-11 px-3 text-lg placeholder:text-[#6b5048] placeholder:opacity-100"
            />
            <button disabled={adding} className="h-11 px-4 sm:px-6 bg-[#231413] text-white font-extrabold cursor-pointer disabled:opacity-50">
              {adding ? "Adding..." : "Add"}
            </button>
          </form>
          {error && <p role="alert" className="-mt-2 font-semibold">{error}</p>}
        </div>
        <Eye />
      </div>
    </div>
  );
}

// His pupil follows the mouse. It moves through a ref, so mouse movement never re-renders the page.
function Eye() {
  const pupil = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    function look(e) {
      const x = (e.clientX / window.innerWidth) * 34 - 24;
      const y = (e.clientY / window.innerHeight) * 12 - 4;
      pupil.current?.setAttribute("transform", `translate(${x} ${y})`);
    }
    window.addEventListener("pointermove", look);
    return () => window.removeEventListener("pointermove", look);
  }, []);

  return (
    <svg viewBox="105 108 250 185" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"
      className="hidden sm:block flex-[0_1_300px] min-w-24 max-h-[calc(var(--face)-88px)] overflow-visible">
      <path d="M182 205 Q178 282 248 284 Q302 280 312 234 Z" fill="#fff" stroke="#231413" strokeWidth="7" strokeLinejoin="round" />
      <g ref={pupil}>
        <circle cx="236" cy="246" r="23" fill="#231413" />
        <circle cx="244" cy="238" r="6" fill="#fff" />
      </g>
      <path className="mouth__brow" d="M345 237 L190 118 L226 164 L120 127 L186 177 L113 188 L215 207 Z"
        fill="#231413" stroke="#231413" strokeWidth="4" strokeLinejoin="round" />
    </svg>
  );
}
