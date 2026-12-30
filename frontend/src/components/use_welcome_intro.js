import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import chompGif from "../assets/gifs/study_munch_big_chomp.gif";
import crackGif from "../assets/gifs/glass_crack.gif";
import idleGif from "../assets/gifs/study_munch_idle.gif";

// GIFs don't report which frame they're on, so these come from the files' own frame timings.
// All are timmings in ms after the chomp GIF starts.
export const BITE_AT = 1170;                  // the jaws snap shut
const CRACK_LEAD_IN = 100;             // glass_crack.gif opens with a 100ms blank frame
const LEAVE_AT = 1800;                 // just before the chomp GIF loops (1920)

// A GIF's playback can be shared by every <img> with the same URL, so a cached one may show up
// already finished. A new blob URL each time makes it start from its first frame.
async function loadFreshGif(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load ${url}`);
  return URL.createObjectURL(await res.blob());
}

// Runs the sequence: "loading" -> "chomp" -> "idle". `cracked` turns on at the bite and stays on.
export function useWelcomeIntro() {
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState("loading");
  const [cracked, setCracked] = useState(false);
  const [gifs, setGifs] = useState(null);   // { chomp, crack }
  const timers = useRef([]);

  useEffect(() => {
    let cancelled = false;
    let urls = [];
    new Image().src = idleGif;              // warm the cache so he's ready when the chomp ends

    Promise.allSettled([loadFreshGif(chompGif), loadFreshGif(crackGif)]).then((results) => {
      urls = results.filter((r) => r.status === "fulfilled").map((r) => r.value);
      if (cancelled) { urls.forEach(URL.revokeObjectURL); return; }

      const [chomp, crack] = results.map((r) => r.value);
      setGifs({ chomp, crack: crack ?? crackGif });
      if (reduceMotion || !chomp) {         // skip straight to the end state
        setCracked(true);
        setPhase("idle");
      } else {
        setPhase("chomp");
      }
    });

    return () => {
      cancelled = true;
      timers.current.forEach(clearTimeout);
      timers.current = [];
      urls.forEach(URL.revokeObjectURL);
    };
  }, [reduceMotion]);

  // Called when the chomp image is on screen, so load time can't knock the timers out of sync.
  function onChompStart() {
    timers.current.push(
      setTimeout(() => setCracked(true), BITE_AT - CRACK_LEAD_IN),
      setTimeout(() => setPhase("idle"), LEAVE_AT),
    );
  }

  return { phase, cracked, gifs, onChompStart };
}
