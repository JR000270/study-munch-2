import { LETTERS } from './quiz_utils';

// How each option looks. The card doesn't know if it's in take or review mode;
// the caller decides each option's `state` and the card just draws it.
const OPTION_STYLES = {
  idle: "border-transparent bg-bubble enabled:hover:border-ember",
  selected: "border-transparent bg-cream text-ink font-semibold",
  correct: "border-green-400 bg-green-950 text-green-100",           // chosen and right
  wrong: "border-red-400 bg-red-900 text-red-50",                   // chosen and wrong
  reveal: "border-green-400 border-dashed text-green-200",              // the right answer, shown by "show me the answers"
};

// One question: header, question text, and options A-D.
// options: [{ id, text, state }]. Leave out onSelect to make the options read-only (review mode).
// actions: buttons for the top-right corner. children: anything to show under the options.
export default function QuestionCard({ number, total, quizName, question, options, onSelect, actions, children }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <p className="font-semibold">{quizName}, question {number} of {total}</p>
        <div className="flex flex-wrap items-center gap-3">{actions}</div>
      </div>

      <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight">{question}</h1>

      <ul className="flex flex-col gap-3">
        {options.map((o, i) => (
          <li key={o.id}>
            <button
              disabled={!onSelect}
              onClick={() => onSelect(o.id)}
              className={`relative w-full min-h-16 flex items-center gap-4 text-left pl-5 pr-16 py-3 border-2 text-lg enabled:cursor-pointer ${OPTION_STYLES[o.state]}`}
            >
              <span className="font-extrabold">{LETTERS[i]}</span>
              <span className="min-w-0 break-words">{o.text}</span>
              {o.state === "selected" && <BiteMark />}
            </button>
          </li>
        ))}
      </ul>

      {children}
    </div>
  );
}

// A bite taken out of the option's right edge. It's filled with the page color, so it looks like a hole.
function BiteMark() {
  return (
    <svg viewBox="0 0 60 100" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"
      className="absolute -right-0.75 -inset-y-0.5 w-12 h-[calc(100%+4px)]">
      <path d="M60 0 H22 A19 19 0 0 0 20 32 A20 20 0 0 0 20 68 A19 19 0 0 0 22 100 H60 Z" className="fill-mouth" />
    </svg>
  );
}

// Previous on the bottom left, Next (plus any extra buttons, like Submit) on the bottom right.
export function QuestionNav({ index, total, onMove, children }) {
  return (
    <div className="flex justify-between gap-2 pt-2">
      <button
        disabled={index === 0}
        onClick={() => onMove(-1)}
        className="munch-btn-ghost"
      >
        Previous
      </button>
      <div className="flex gap-2">
        <button
          disabled={index === total - 1}
          onClick={() => onMove(1)}
          className="munch-btn"
        >
          Next
        </button>
        {children}
      </div>
    </div>
  );
}
