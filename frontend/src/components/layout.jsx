import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { getTopics, createTopic } from '../api';
import { MonsterMouth } from './mouth/monster_mouth';
import HomeFace from './mouth/home_face';
import TopBar from './top_bar';

const TOPIC_KEY = "studymunch_topic";

export default function Layout({ user, onSignOut }) {
  const isHome = useLocation().pathname === "/home";

  const [topic, setTopicState] = useState(() => {
    // a function passed to useState runs only on the first render
    try { return JSON.parse(localStorage.getItem(TOPIC_KEY)); }
    catch { return null; }
  });

  // The topics live here, not in Home, because two places need them:
  // the list (Home) and the add-topic box on the Muncher's face (HomeFace).
  const [topics, setTopics] = useState([]);
  const [topicsLoading, setTopicsLoading] = useState(true);
  const [topicsError, setTopicsError] = useState("");

  // load the topics each time the user lands on home
  useEffect(() => {
    if (!isHome) return;
    getTopics()
      .then((list) => { setTopics(list); setTopicsError(""); })
      .catch((err) => setTopicsError(err.message))
      .finally(() => setTopicsLoading(false));
  }, [isHome]);

  async function addTopic(name) {
    const created = await createTopic(name);
    setTopics((prev) => [...prev, created]);   // add to the list without refetching
  }

  function setTopic(t) {
    setTopicState(t);
    if (t) localStorage.setItem(TOPIC_KEY, JSON.stringify(t));   // localStorage only stores strings
    else localStorage.removeItem(TOPIC_KEY);
  }

  function handleSignOut() {
    setTopic(null);   // otherwise the next person to sign in on this browser inherits your topic
    onSignOut();
  }

  // Outlet is where the sub pages (chat room, quizzes, etc.) render. The context hands them the user, topic and helpers.
  const page = <Outlet context={{ user, topic, setTopic, topics, topicsLoading, topicsError, signOut: handleSignOut }} />;

  return (
    <MonsterMouth wide={isHome} face={<HomeFace user={user} onAddTopic={addTopic} onSignOut={handleSignOut} />}>
      {isHome ? page : (
        <div className="h-full flex flex-col">
          <TopBar user={user} topic={topic} onSignOut={handleSignOut} />
          {/* pb-16 keeps the end of the page clear of the bottom teeth */}
          <main className="chat-scroll flex-1 min-h-0 overflow-y-auto px-[clamp(20px,4vw,48px)] pt-7 pb-16">
            {page}
          </main>
        </div>
      )}
    </MonsterMouth>
  );
}
