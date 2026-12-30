// One row in a list of chats, quizzes, decks, files: click the name to open it, ✕ to delete it.
// Leave out onOpen for things that can't be opened. meta: small text on the right.
export default function ItemRow({ name, meta, onOpen, onDelete }) {
  const label = (
    <>
      <span className="min-w-0 truncate text-lg font-semibold">{name}</span>
      {meta && <span className="shrink-0 text-[15px] text-blush">{meta}</span>}
    </>
  );
  const labelClass = "flex-1 min-w-0 flex items-center justify-between gap-4 px-3 py-3 rounded-md text-left";

  return (
    <li className="flex items-center gap-1 border-b border-line">
      {onOpen
        ? <button onClick={onOpen} className={`${labelClass} hover:bg-bubble/60 cursor-pointer`}>{label}</button>
        : <span className={labelClass}>{label}</span>}
      <button onClick={onDelete} aria-label={`Delete ${name}`}
        className="size-11 shrink-0 rounded-md text-blush hover:bg-red-900 hover:text-white cursor-pointer">
        ✕
      </button>
    </li>
  );
}
