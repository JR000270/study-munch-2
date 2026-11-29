import { useOutletContext, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { getDecks, getCards, createDeck, deleteDeck } from '../api';
// import { motion } from "motion/react"

export default function Flashcards() {
  const { topic } = useOutletContext();

  const [decks, setDecks] = useState([]);
  const [deck, setDeck] = useState(null);
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newName, setNewName] = useState("");
  const [includeWiki, setIncludeWiki] = useState(false);
  const [wikiQuery, setWikiQuery] = useState("");

  // load decks whenever the topic changes
  useEffect(() => {
    if (!topic) return;
    getDecks(topic.id)
      .then(setDecks)
      .catch(() => setError("Failed to load decks."))
      .finally(() => setLoading(false));
  }, [topic]);

  // load cards whenever a deck is selected
  useEffect(() => {
    if (!deck) return;
    getCards(deck.id)
      .then(setCards)
      .catch(() => setError("Failed to load cards."));
  }, [deck]);

  if (!topic) {
    return <p className="text-orange-200">Pick a topic on <Link to="/home" className="underline">Home</Link> first.</p>;
  }

  return (
    <>
      <h2 className="text-2xl text-orange-400">Flashcards about {topic.name}</h2>

      {error && <p className="text-red-400">{error}</p>}

      <div className= "border border-amber-500 rounded max-w-xl p-3 flex flex-col gap-2">
        {!deck && (
          <div>
            {loading && <p className="text-orange-200">Loading decks...</p>}
            {!loading && decks.length === 0 && (
              <p className="text-orange-200">No decks yet. Add your first one below.</p>
            )}
            <ul>
              {decks.map((d) => (
                <li key={d.id} className="flex items-center gap-1">
                  <button className="flex-1 text-left px-3 py-2 rounded text-orange-200 hover:bg-amber-950/50"
                  onClick={() => setDeck(d)}>
                    {d.name}
                  </button>
                  <button
                    aria-label={`Delete ${d.name}`}
                    className="px-3 py-2 rounded text-orange-200 hover:bg-red-900/60 hover:text-red-300"
                    onClick={async () => {
                      if (!window.confirm(`Delete "${d.name}" and all its cards?`)) return;
                      setError("");
                      try {
                        await deleteDeck(d.id);
                        setDecks((prev) => prev.filter((x) => x.id !== d.id));
                      } catch {
                        setError("Failed to delete deck.");
                      }
                    }}
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
            <form className="flex gap-2 pt-2 border-t border-amber-700" onSubmit={async (e) => {
              e.preventDefault();
              if (!newName.trim()) return;
              setError("");
              try {
                const newDeck = await createDeck(topic.id, newName, {
                  includeWikipedia: includeWiki,
                  wikiQuery: wikiQuery.trim(),
                });
                setDecks([...decks, newDeck]);
                setNewName("");
                setWikiQuery("");
              } catch {
                setError("Failed to create deck.");
              }
            }}>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="flex-1 p-2 rounded bg-black text-white"
                placeholder="Enter deck name"
              />
              <label>
                <input
                  type="checkbox"
                  checked={includeWiki}
                  className="border border-amber-600 rounded"
                  onChange={(e) => setIncludeWiki(e.target.checked)}
                />
                Include Wikipedia search
              </label>
              {includeWiki && (
                <input
                  type="text"
                  value={wikiQuery}
                  onChange={(e) => setWikiQuery(e.target.value)}
                  className="p-2 rounded bg-amber-600 text-white"
                  placeholder="Wikipedia search (optional, defaults to topic)"
                />
              )}
              <button type="submit" className="p-2 rounded bg-amber-600 text-white">
                Create Deck
              </button>
            </form>
          </div>
        )}
        {deck && (
          <div>
            <button onClick={() => { setDeck(null); setCards([]); }} className="p-2 rounded bg-amber-600 text-white">
              Back to decks
            </button>
            <h3 className="text-xl text-orange-400">Cards in {deck.name}</h3>
            <ul>
              {cards.map((card) => (
                <li key={card.id}>
                  <p className="text-lg font-semibold text-amber-600">{card.front}</p>
                  <p className="text-md text-amber-400">{card.back}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </>
  );
}
