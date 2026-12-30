// "Include Wikipedia search" checkbox, plus the search box it reveals. Used when creating quizzes and decks.
export default function WikiFields({ include, onInclude, query, onQuery }) {
  return (
    <>
      <label className="self-start min-h-11 flex items-center gap-3 cursor-pointer">
        <input type="checkbox" checked={include} onChange={(e) => onInclude(e.target.checked)} className="size-5 accent-skin" />
        Include Wikipedia search
      </label>
      {include && (
        <input
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          aria-label="Wikipedia search"
          placeholder="Wikipedia search (optional, defaults to topic)"
          className="munch-input"
        />
      )}
    </>
  );
}
