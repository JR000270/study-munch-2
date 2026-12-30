import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
//import muncherAvatar from '../assets/images/study_munch.png';
import muncherIdle from '../assets/gifs/study_munch_idle.gif';

const links = [
  { to: "/home", label: "Home" },
  { to: "/chat", label: "Chats" },
  { to: "/quizzes", label: "Quizzes" },
  { to: "/flashcards", label: "Flashcards" },
  { to: "/files", label: "Files" },
];

const TOPIC_KEY = "studymunch_topic";

export default function Layout({ user, onSignOut }) {
  const [topic, setTopicState] = useState(() => {
    // a function passed to useState runs only on the first render
    try { return JSON.parse(localStorage.getItem(TOPIC_KEY)); }
    catch { return null; }
  });

  function setTopic(t) {
    setTopicState(t);
    if (t) localStorage.setItem(TOPIC_KEY, JSON.stringify(t));   // localStorage only stores strings
    else localStorage.removeItem(TOPIC_KEY);
  }

  function handleSignOut() {
    setTopic(null);   // otherwise the next person to sign in on this browser inherits your topic
    onSignOut();
  }

  const [collapsed, setCollapsed] = useState(false); 

  // NavLink calls this with { isActive }, so the current page's link can be highlighted
  const linkClass = ({ isActive }) =>
    `block px-3 py-2 rounded ${isActive ? "bg-amber-700/50 text-orange-400" : "text-orange-200 hover:bg-amber-900/50"}`;

  return (
    //top bar of layout with study munch title
    <div className="h-screen flex flex-col">
      <header className="relative z-10 flex items-center gap-3 px-6 py-3 bg-orange-800/40 border-b rounded-br-4xl border-amber-900 shadow-amber-500/30 shadow-xl">
        <img src={muncherIdle} alt="study munch " className="w-12 h-12 shrink-0 rounded-full object-cover" />
        <div>
          <h1 className="text-3xl font-bold text-orange-500">Study Munch</h1>
          <p className="text-orange-200 text-sm">{topic ? `Munching on: ${topic.name}` : "No topic selected"}</p>
        </div>
      </header>

      {/*Sidebar with nav buttons*/}
      <div className="flex flex-1 min-h-0">
        <aside className={`${collapsed ? "w-14" : "w-64"} flex flex-col bg-gray-800 border-r border-amber-900 p-3 transition-all`}>
          <button onClick={() => setCollapsed(!collapsed)} className="self-end text-orange-400 cursor-pointer">
            {collapsed ? ">>" : "<<"}
          </button>

          {!collapsed && (
            <>
              <nav className="mt-2 flex flex-col gap-1">
                {links.map((link) => (
                  <NavLink key={link.to} to={link.to} className={linkClass}>
                    {link.label}
                  </NavLink>
                ))}
              </nav>

              {/* mt-auto pushes this to the bottom */}
              <div className="mt-auto flex flex-col gap-1">
                <NavLink to="/user" className={linkClass}>{user.username}</NavLink>
                <button onClick={handleSignOut} className="text-left px-3 text-sm text-orange-300 underline">
                  Sign out
                </button>
              </div>
            </>
          )}
        </aside>

        <main className="flex-1 overflow-y-auto p-6 bg-gray-900">
          {/* space for the different sub pages like chat room ,quizzes, etc.
           Passing the context & functions like the user and topic */}
          <Outlet context={{ user, topic, setTopic, signOut: handleSignOut }} />   
        </main>
      </div>
    </div>
  );
}