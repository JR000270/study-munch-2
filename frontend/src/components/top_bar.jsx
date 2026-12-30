import { NavLink, useNavigate } from 'react-router-dom';
import { useBite } from './mouth/use_bite';
import muncherIdle from '../assets/gifs/study_munch_idle.gif';

const tabs = [
  { to: "/chat", label: "Chats" },
  { to: "/quizzes", label: "Quizzes" },
  { to: "/flashcards", label: "Flashcards" },
  { to: "/files", label: "Files" },
];

// NavLink calls this with { isActive }, so the current page's link can be highlighted
const tabClass = ({ isActive }) =>
  `py-2 border-b-3 font-semibold whitespace-nowrap ${
    isActive ? "border-skin text-cream" : "border-transparent text-blush hover:text-cream"
  }`;

// The slim bar at the top of every page except home. The top padding clears the teeth.
export default function TopBar({ user, topic, onSignOut }) {
  const navigate = useNavigate();
  const bite = useBite();

  return (
    <header className="shrink-0 flex flex-wrap items-center gap-x-8 gap-y-1 bg-gum px-[clamp(20px,4vw,48px)] pt-13 pb-2">
      <button onClick={() => bite(() => navigate("/home"))}
        className="group flex-1 basis-0 min-w-40 flex items-center gap-3 text-left cursor-pointer">
        <img src={muncherIdle} alt="" className="size-12 shrink-0 rounded-full object-cover" />
        <span className="min-w-0 flex flex-col">
          <span className="font-display text-lg leading-tight truncate">{topic ? topic.name : "Study Munch"}</span>
          <span className="text-[15px] text-blush group-hover:underline">Back to home</span>
        </span>
      </button>

      {/* order-last + w-full: on a small window the tabs drop to their own row */}
      <nav aria-label="Study modes" className="order-last w-full flex justify-between gap-6 sm:justify-start md:order-none md:w-auto">
        {tabs.map((tab) => (
          <NavLink key={tab.to} to={tab.to} className={tabClass}>{tab.label}</NavLink>
        ))}
      </nav>

      <div className="flex md:flex-1 md:basis-0 justify-end gap-4 text-[15px] whitespace-nowrap">
        <NavLink to="/user" className={({ isActive }) => `max-w-64 truncate hover:underline ${isActive ? "text-glow" : ""}`}>
          {"Welcome back," + user.username}
        </NavLink>
        <button onClick={onSignOut} className="text-blush underline cursor-pointer">Sign out</button>
      </div>
    </header>
  );
}
