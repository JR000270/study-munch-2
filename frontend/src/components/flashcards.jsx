import { useOutletContext } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { getDecks, getCards, createDeck, deleteDeck } from '../api';
import DeckDisplay from './deck_display';
import ItemRow from './item_row';
import NoTopic from './no_topic';
import WikiFields from './wiki_fields';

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
  const [creating, setCreating] = useState(false);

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

  if (!topic) return <NoTopic />;

  //for adding a new deck (slow: the backend writes the cards with the LLM)
  async function handleAdd(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    setError("");
    setCreating(true);
    try {
      const newDeck = await createDeck(topic.id, newName.trim(), {
        includeWikipedia: includeWiki,
        wikiQuery: wikiQuery.trim(),
      });
      setDecks((prev) => [...prev, newDeck]);
      setNewName("");
      setWikiQuery("");
    } catch {
      setError("Failed to create deck.");
    } finally {
      setCreating(false);
    }
  }

  //for deleting a deck (and its cards) from the topic
  async function handleDelete(d) {
    if (!window.confirm(`Delete "${d.name}" and all its cards?`)) return;
    setError("");
    try {
      await deleteDeck(d.id);
      setDecks((prev) => prev.filter((x) => x.id !== d.id));
    } catch {
      setError("Failed to delete deck.");
    }
  }

  if (deck) {
    return (
      <div className="max-w-5xl mx-auto">
        <button onClick={() => { setDeck(null); setCards([]); }} className="munch-link">Back to decks</button>
        <h1 className="text-2xl font-extrabold truncate">{deck.name}</h1>
        {error && <p role="alert" className="text-red-300">{error}</p>}
        <DeckDisplay key={deck.id} cards={cards} />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-5">
      <h1 className="font-display text-3xl">Flashcards</h1>
      {loading && <p>Loading decks...</p>}
      {!loading && decks.length === 0 && <p className="text-lg">No decks yet. Cook up your first one below.</p>}
      <ul>
        {decks.map((d) => (
          <ItemRow key={d.id} name={d.name} onOpen={() => setDeck(d)} onDelete={() => handleDelete(d)} />
        ))}
      </ul>

      <form onSubmit={handleAdd} className="flex flex-col gap-4">
        <h2 className="text-xl font-extrabold">Cook up a new deck</h2>
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          aria-label="Deck name"
          placeholder="Deck name"
          className="munch-input"
        />
        <WikiFields include={includeWiki} onInclude={setIncludeWiki} query={wikiQuery} onQuery={setWikiQuery} />
        <button disabled={!newName.trim() || creating} className="munch-btn self-start">
          {creating ? "Creating..." : "Create deck"}
        </button>
      </form>
      {error && <p role="alert" className="text-red-300">{error}</p>}
    </div>
  );
}
