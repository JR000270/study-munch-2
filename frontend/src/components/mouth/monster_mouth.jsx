import { useCallback, useEffect, useRef, useState } from "react";
import { BiteContext } from "./use_bite";
import "./monster_mouth.css";

// How long each part of the bite takes, in milliseconds.
// CLOSE_MS and OPEN_MS are handed to the CSS below, so change them only here.
const CLOSE_MS = 240;
const HOLD_MS = 380;       // shortest time the mouth stays shut
const OPEN_MS = 700;
const GIVE_UP_MS = 4000;   // open anyway if the new page is still loading

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

// wide: true on the home page (mouth open), false in the workspace (teeth peek in)
// face: what sits on the top jaw on the home page
export function MonsterMouth({ wide = false, face = null, children }) {
  const [shut, setShut] = useState(false);
  const biting = useRef(false);    // a ref, so a double click can't start two bites
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const bite = useCallback(async (swapPage) => {
    if (biting.current) return;
    biting.current = true;
    try {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        await swapPage();
        return;
      }
      setShut(true);                                          // 1. slam shut
      await wait(CLOSE_MS);
      const swapped = Promise.resolve().then(swapPage);       // 2. change the page while it's hidden
      await Promise.all([wait(HOLD_MS), Promise.race([swapped, wait(GIVE_UP_MS)])]);
    } finally {
      biting.current = false;
      if (mounted.current) setShut(false);                    // 3. open, even if the swap failed
    }
  }, []);

  const pose = shut ? "shut" : wide ? "wide" : "peek";

  return (
    <BiteContext.Provider value={bite}>
      <div className="mouth" data-pose={pose} data-wide={wide}
        style={{ "--close": `${CLOSE_MS}ms`, "--open": `${OPEN_MS}ms` }}>
        <div className="mouth__page chat-scroll">{children}</div>
        <div className="mouth__jaws">
          <div className="mouth__jaw mouth__jaw--top">
            <div className="mouth__face">{face}</div>
            <JawTeeth side="top" />
          </div>
          <div className="mouth__jaw mouth__jaw--bottom">
            <JawTeeth side="bottom" />
          </div>
        </div>
      </div>
    </BiteContext.Provider>
  );
}

// One tooth, repeated across the screen. The bottom row is shifted half a tooth so the two rows lock together.
function JawTeeth({ side }) {
  const top = side === "top";
  const id = `munch-teeth-${side}`;
  return (
    <svg className={`mouth__teeth mouth__teeth--${side}`} width="100%" height="84" aria-hidden="true">
      <defs>
        <pattern id={id} x={top ? 0 : 60} y={top ? 0 : -20} width="120" height="124" patternUnits="userSpaceOnUse">
          <path d={top ? "M0 -4 L60 76 L120 -4 Z" : "M0 108 L60 28 L120 108 Z"}
            fill="#fff" stroke="#231413" strokeWidth="7" strokeLinejoin="round" />
        </pattern>
      </defs>
      <rect width="100%" height="84" fill={`url(#${id})`} />
    </svg>
  );
}
