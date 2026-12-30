import { useOutletContext } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { getChats, createChat, deleteChat, getMessages, sendMessage } from '../api';
import muncherChomping from '../assets/gifs/study_munch_biting.webp';
import ItemRow from './item_row';
import NoTopic from './no_topic';

export default function ChatRoom() {
  const { topic } = useOutletContext();

  const [chats, setChats] = useState([]);
  const [chat, setChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newName, setNewName] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);

  // a ref holds a direct handle to a real DOM element, without causing re-renders
  const bottomRef = useRef(null);

  //load the topic and its chats once, when ChatRoom mounts
  useEffect(() => {
    if (!topic) return;
    getChats(topic.id)
      .then(setChats)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
    }, [topic?.id]);

  // load the messages whenever a different chat is selected
  useEffect(() => {
    if (!chat) return; // no chat picked yet: nothing to load
    getMessages(chat.id)
      .then(setMessages)
      .catch((err) => setError(err.message));
  }, [chat?.id]);

  // whenever the message list changes (chat opened, message sent, reply arrived), scroll to the bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  if (!topic) {
    return <NoTopic />;
  }

  //for adding a new chat to the topic
  async function handleAdd(e) {
      e.preventDefault();
      if (!newName.trim()) return;
      try {
        const created = await createChat(topic.id, newName.trim());
        setChats((prev) => [...prev, created]);   // add to the list without refetching
        setNewName("");
      } catch (err) {
        setError(err.message);
      }
    }

  //for deleting a chat (and its messages) from the topic
  async function handleDelete(c) {
      if (!window.confirm(`Delete "${c.name}" and all its messages?`)) return;
      setError("");
      try {
        await deleteChat(c.id);
        setChats((prev) => prev.filter((x) => x.id !== c.id));   // remove from the list without refetching
      } catch (err) {
        setError(err.message);
      }
    }

  //for sending a new message in the selected chat
  async function handleSendMessage(e) {
      e.preventDefault();
      const text = newMessage.trim();
      if (!text || !chat) return;
      setError("");   // clear the last error before trying again
      setSending(true);
      setNewMessage("");
      // show the user's message immediately, before waiting on the LLM
      setMessages((prev) => [...prev, { role: "user", content: text }]);
      try {
        const response = await sendMessage(chat.id, text);
        setMessages((prev) => [...prev, response]);   // then append the assistant's reply
      } catch (err) {
        setError(err.message);
        setNewMessage(text); // give the text back so the user can retry
      } finally {
        setSending(false);
      }
    }

  if (!chat) {
    return (
      <div className="max-w-3xl mx-auto flex flex-col gap-5">
        <h1 className="font-display text-3xl">Chats</h1>
        {loading && <p>Loading...</p>}
        {!loading && chats.length === 0 && <p className="text-lg">Nothing to chew on yet. Start your first chat below.</p>}
        <ul>
          {chats.map((c) => (
            <ItemRow key={c.id} name={c.name} onOpen={() => setChat(c)} onDelete={() => handleDelete(c)} />
          ))}
        </ul>

        <form onSubmit={handleAdd} className="flex gap-2">
          <input value={newName} onChange={(e) => setNewName(e.target.value)} aria-label="New chat name" placeholder="New chat name" className="munch-input flex-1" />
          <button className="munch-btn">Add</button>
        </form>
        {error && <p role="alert" className="text-red-300">{error}</p>}
      </div>
    );
  }

  return (
    // fills <main> exactly, so <main> never scrolls: only the message list in the middle does
    <div className="h-full max-w-4xl mx-auto flex flex-col">
      {/*header with back button and chat name*/}
      <div className="shrink-0 pb-3 border-b border-line">
        <button onClick={() => setChat(null)} className="munch-link">Back to chats</button>
        <h1 className="text-2xl font-extrabold truncate">{chat.name}</h1>
      </div>

      {/*chat room: takes the leftover height and scrolls (min-h-0 lets it be shorter than its messages)*/}
      <div className="chat-scroll flex-1 min-h-0 overflow-y-auto">
        <div className="flex flex-col gap-6 py-6 pr-3">
          {messages.length === 0 && <p>No messages yet. Start the conversation below.</p>}

          {messages.map((m, i) => (
            <p key={i} className={`max-w-[85%] text-lg break-words ${
              m.role === "user" ? "self-end px-4.5 py-3 bg-bubble rounded-2xl rounded-br-xs" : "self-start leading-relaxed"
            }`}>
              {m.content}
            </p>
          ))}
        </div>

        {/* invisible marker at the very end of the messages: the auto-scroll target */}
        <div ref={bottomRef} />
      </div>

      {error && <p role="alert" className="shrink-0 py-2 text-red-300">{error}</p>}

      {/*Sending messages*/}
      <form onSubmit={handleSendMessage} className="shrink-0 flex gap-2 p-2 bg-gum border border-ember rounded-lg">
        <input value={newMessage} onChange={(e) => setNewMessage(e.target.value)} aria-label="Your message" placeholder="Ask about your files" className="framed-input flex-1 min-w-0 px-3 placeholder:text-blush placeholder:opacity-100" />
        <button className="munch-btn" disabled={sending}>{sending ? "Sending..." : "Send"}</button>
      </form>

      {/* the Study Muncher chomps from the bottom of the screen while waiting on a reply */}
      {sending && (
        <img
          src={muncherChomping}
          alt="The Muncher is chomping..."
          className="fixed bottom-0 left-1/2 w-400 pointer-events-none z-50 animate-munch-rise"
        />
      )}
    </div>
  );
}
