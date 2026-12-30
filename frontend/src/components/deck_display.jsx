import { useState } from 'react';
import { motion, AnimatePresence } from "motion/react";

// Slide variants: `direction` is 1 for next (enter from right), -1 for previous (enter from left).
const slide = {
  enter: (direction) => ({ x: direction * 300, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction) => ({ x: direction * -300, opacity: 0 }),
};

export default function DeckDisplay({ cards }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [flipped, setFlipped] = useState(false);

  if (!cards || cards.length === 0) {
    return <p>This deck has no cards yet!</p>;
  }

  // Guard against the deck shrinking (e.g. a card was removed) while we're past the end.
  const current = Math.min(index, cards.length - 1);
  const card = cards[current];

  const go = (step) => {
    setDirection(step);
    setFlipped(false);
    // Wrap around both ends: first -> last on "<", last -> first on ">".
    setIndex((current + step + cards.length) % cards.length);
  };

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      <div className="flex items-center gap-4 w-full">
        <button
          aria-label="Previous card"
          onClick={() => go(-1)}
          className="font-display text-4xl sm:text-6xl text-skin hover:text-glow px-2 select-none cursor-pointer"
        >
          &lt;
        </button>

        <div className="relative flex-1 h-[clamp(260px,52vh,560px)] overflow-hidden">
          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            <motion.div
              key={card.id ?? current}
              custom={direction}
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="absolute inset-0"
              style={{ perspective: 1000 }}
            >
              {/* Inner element flips; outer element slides. Keeping them separate avoids transform conflicts. */}
              <motion.button
                onClick={() => setFlipped((f) => !f)}
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={{ duration: 0.4 }}
                className="relative w-full h-full cursor-pointer"
                style={{ transformStyle: "preserve-3d" }}
                aria-label={flipped ? "Show front" : "Show back"}
              >
                <div
                  className="absolute inset-0 flex items-center justify-center p-6 rounded-2xl bg-cream text-ink"
                  style={{ backfaceVisibility: "hidden" }}
                >
                  <p className="max-h-full overflow-y-auto text-3xl sm:text-5xl font-extrabold text-center break-words">
                    {card.front}
                  </p>
                </div>
                <div
                  className="absolute inset-0 flex items-center justify-center p-6 rounded-2xl bg-[#ffc387] text-ink"
                  style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                >
                  <p className="max-h-full overflow-y-auto text-2xl sm:text-4xl text-center break-words">
                    {card.back}
                  </p>
                </div>
              </motion.button>
            </motion.div>
          </AnimatePresence>
        </div>

        <button
          aria-label="Next card"
          onClick={() => go(1)}
          className="font-display text-4xl sm:text-6xl text-skin hover:text-glow px-2 select-none cursor-pointer"
        >
          &gt;
        </button>
      </div>

      <p className="text-lg">
        {current + 1}/{cards.length}
      </p>
    </div>
  );
}
