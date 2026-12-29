import { useOutletContext, Link} from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { getChats, createChat, deleteChat, getMessages, sendMessage } from '../api';
import muncherChomping from '../assets/gifs/study_munch_biting.webp';
// import muncherAvatar from '../assets/images/study_munch.png';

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
    return <p className="text-orange-200">Pick a topic on <Link to="/home" className="underline">Home</Link> first.</p>;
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

  return (
    <>
      {!chat && (
          <div>
            <h2 className="text-2xl text-orange-400">Chats about {topic.name}</h2>
            <div className= "border border-amber-500 rounded max-w-xl p-3 flex flex-col gap-2">
              <ul>
                {loading && <li className="text-orange-200">Loading...</li>}
                {!loading && chats.length === 0 && (
                  <li className="text-orange-200">No chats yet. Add your first one below.</li>
                  )}
                {chats.map((c) => (
                  <li key={c.id} className="flex items-center gap-1">
                    <button onClick={() => setChat(c)} className="flex-1 text-left px-3 py-2 rounded text-orange-200 hover:bg-amber-950/50">
                      {c.name}
                    </button>
                    <button
                      onClick={() => handleDelete(c)}
                      aria-label={`Delete ${c.name}`}
                      className="px-3 py-2 rounded text-orange-200 hover:bg-red-900/60 hover:text-red-300"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>

              <form onSubmit={handleAdd} className="flex gap-2 pt-2 border-t border-amber-700">
                <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="New chat name" className="flex-1 p-2 rounded bg-black text-white" />
                <button className="p-2 rounded bg-orange-500 font-bold">Add</button>
              </form>
              {error && <p className="text-red-400 text-sm">{error}</p>}
             </div>
          </div>
      )}
      {chat && (
        // fills <main> exactly, so <main> never scrolls: only the message list in the middle does
        <div className="h-full flex flex-col">
          {/*header with back button and chat name*/}
          <div className="shrink-0 border-b border-amber-700 p-3">
            <button onClick={() => setChat(null)} className="text-orange-400 underline mb-2 hover:cursor-pointer">Back to chats</button>
            <h2 className="text-2xl text-orange-400">Chat: {chat.name}</h2>
          </div>
          {/*chat room: takes the leftover height and scrolls (min-h-0 lets it be shorter than its messages)*/}
          <div className="chat-scroll flex-1 min-h-0 overflow-y-auto">
            
            {/*showing chat messages*/}
            <div className="flex flex-col gap-3 my-3 px-5">

              {messages.length === 0 && <p className="text-orange-200">No messages yet. Start the conversation below.</p>}
              
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={` py-2 max-w-[75%] ${
                    m.role === "user"
                      ? "self-end text-right"
                      : "self-start"
                  }`}
                >
                  {/* name row: flex lines the avatar and name up side by side
                  <div className={`flex items-center gap-2 px-4 mb-1 ${m.role === "user" ? "justify-end" : ""}`}>
                    {m.role !== "user" && (
                      <img src={muncherAvatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                    )}
                    <p className="text-orange-400 text-lg">{m.role === "user" ? "You" : "The Muncher"}</p>
                  </div> */}
                  <p className="px-6 text-orange-200 text-lg border rounded border-amber-700 bg-amber-900/40">{m.content}</p>
                </div>
              ))}
            </div>

            {/* invisible marker at the very end of the messages: the auto-scroll target */}
            <div ref={bottomRef} />
          </div>

            {/*Sending messages*/}
            <form onSubmit={handleSendMessage} className="shrink-0 flex gap-2 pt-2 border-t border-amber-700">
                  <input value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Type your message..." className="flex-1 p-2 rounded bg-black text-white" />
                  {sending ? (
                    <button className="p-2 rounded bg-orange-500 font-bold" disabled>
                      Sending...
                    </button>
                  ) : (
                    <button className="p-2 rounded bg-orange-500 font-bold">
                      Send
                    </button>
                  )}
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
        )}
    </>
  );
}