import { LETTERS } from './quiz_utils';

// How each option looks. The card doesn't know if it's in take or review mode;
// the caller decides each option's `state` and the card just draws it.
const OPTION_STYLES = {
  idle: "border-amber-600 text-orange-200 enabled:hover:bg-amber-950/50",
  selected: "border-orange-400 bg-orange-500 text-black font-semibold",
  correct: "border-green-500 bg-green-900/50 text-green-200",           // chosen and right
  wrong: "border-red-500 bg-red-900/50 text-red-200",                   // chosen and wrong
  reveal: "border-green-500 border-dashed text-green-300",              // the right answer, shown by "show me the answers"
};

// One question: header, question text, and options A-D.
// options: [{ id, text, state }]. Leave out onSelect to make the options read-only (review mode).
// actions: buttons for the top-right corner. children: anything to show under the options.
export default function QuestionCard({ number, total, quizName, question, options, onSelect, actions, children }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-orange-200">Question {number}/{total}</p>
          <h2 className="text-2xl text-orange-400">{quizName}</h2>
        </div>
        <div className="flex items-center gap-2">{actions}</div>
      </div>

      <p className="text-xl text-white">{question}</p>

      <ul className="flex flex-col gap-2">
        {options.map((o, i) => (
          <li key={o.id}>
            <button
              disabled={!onSelect}
              onClick={() => onSelect(o.id)}
              className={`w-full flex gap-3 text-left px-4 py-3 rounded border-2 enabled:cursor-pointer ${OPTION_STYLES[o.state]}`}
            >
              <span className="font-bold">{LETTERS[i]}.</span>
              <span>{o.text}</span>
            </button>
          </li>
        ))}
      </ul>

      {children}
    </div>
  );
}

// Previous on the bottom left, Next (plus any extra buttons, like Submit) on the bottom right.
export function QuestionNav({ index, total, onMove, children }) {
  return (
    <div className="flex justify-between pt-2 border-t border-amber-700">
      <button
        disabled={index === 0}
        onClick={() => onMove(-1)}
        className="px-4 py-2 rounded bg-amber-600 text-white disabled:opacity-40 enabled:cursor-pointer"
      >
        Previous
      </button>
      <div className="flex gap-2">
        <button
          disabled={index === total - 1}
          onClick={() => onMove(1)}
          className="px-4 py-2 rounded bg-amber-600 text-white disabled:opacity-40 enabled:cursor-pointer"
        >
          Next
        </button>
        {children}
      </div>
    </div>
  );
}
