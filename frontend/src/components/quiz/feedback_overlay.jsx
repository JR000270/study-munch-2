import { motion, AnimatePresence } from "motion/react";
import { PASS_MARK, toPercent } from './quiz_utils';
import Teeth from './teeth';

// Pop-up shown after submitting a quiz. result: { score, total, results } from submitAttempt, or null to hide.
export default function FeedbackOverlay({ result, onContinue }) {
  const percent = result ? toPercent(result.score, result.total) : 0;
  const passed = percent >= PASS_MARK;

  // one tooth per question, split over the two jaws: a wrong answer knocks that tooth out
  const teeth = result ? result.results.map((r) => r.is_correct) : [];
  const half = Math.ceil(teeth.length / 2);

  return (
    <AnimatePresence>
      {result && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="quiz-feedback-title"
            className="flex flex-col items-center gap-3 w-full max-w-lg mx-4 p-8 rounded-2xl border-4 border-skin bg-mouth text-cream text-center"
            initial={{ scale: 0.6, y: 40 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.6, y: 40 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            {teeth.length > 0 && (
              <div className="w-full flex flex-col gap-1 px-3 mb-2 bg-[#1f0a0c] border-y-10 border-skin">
                <Teeth flags={teeth.slice(0, half)} className="w-full max-h-16" />
                {/* the bottom jaw can be one tooth short, so it's scaled to keep both rows the same tooth size */}
                {teeth.length > half && (
                  <div style={{ width: `${((teeth.length - half) / half) * 100}%` }}>
                    <Teeth up flags={teeth.slice(half)} className="w-full max-h-16" />
                  </div>
                )}
              </div>
            )}
            <p className="font-display text-5xl">{percent}%</p>
            <p>{result.score}/{result.total} correct</p>
            <h3 id="quiz-feedback-title" className={`text-2xl font-extrabold ${passed ? "text-green-300" : "text-glow"}`}>
              {passed ? "Good job!" : "Keep at it!"}
            </h3>
            <button
              autoFocus
              onClick={onContinue}
              className="munch-btn mt-2"
            >
              Continue
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
