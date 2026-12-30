import { useOutletContext, useNavigate } from 'react-router-dom';
import { useBite } from './mouth/use_bite';

const shortcuts = [
  { to: "/chat", label: "Chats" },
  { to: "/quizzes", label: "Quizzes" },
  { to: "/flashcards", label: "Flashcards" },
];

// The topic list inside the open mouth. The headline and add-topic box are in mouth/home_face.jsx.
export default function Home() {
  const { topic, setTopic, topics, topicsLoading, topicsError } = useOutletContext();
  const navigate = useNavigate();
  const bite = useBite();

  // the mouth bites shut, the page changes while it's hidden, then it opens on the topic
  function open(t, to) {
    bite(() => {
      setTopic(t);
      navigate(to);
    });
  }

  return (
    <main className="px-[clamp(20px,4.5vw,64px)]">
      <h2 className="sr-only">Topics</h2>
      {topicsError && <p role="alert" className="text-red-300">{topicsError}</p>}
      {topicsLoading && <p>Loading...</p>}
      {!topicsLoading && !topicsError && topics.length === 0 && (
        <p className="text-lg">No topics yet. Feed me your first one above.</p>
      )}
      <ul>
        {topics.map((t) => (
          <li key={t.id} className="flex flex-wrap items-center gap-x-8 border-b-2 border-line">
            <button onClick={() => open(t, "/chat")}
              className={`flex-1 basis-80 min-w-0 py-1.5 text-left font-display text-2xl leading-snug break-words cursor-pointer hover:text-glow ${
                topic?.id === t.id ? "text-skin" : ""
              }`}>
              {t.name}
            </button>
            <span className="flex gap-5">
              {shortcuts.map((s) => (
                <button key={s.to} onClick={() => open(t, s.to)} aria-label={`${s.label} for ${t.name}`}
                  className="min-h-11 text-glow font-extrabold cursor-pointer hover:underline">
                  {s.label}
                </button>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </main>
  );
}
