import { motion, AnimatePresence } from "motion/react";
import { PASS_MARK, toPercent } from './quiz_utils';

// Pop-up shown after submitting a quiz. result: { score, total } from submitAttempt, or null to hide.
export default function FeedbackOverlay({ result, onContinue }) {
  const percent = result ? toPercent(result.score, result.total) : 0;
  const passed = percent >= PASS_MARK;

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
            className="flex flex-col items-center gap-3 p-8 rounded-2xl border-4 border-orange-500 bg-black text-center"
            initial={{ scale: 0.6, y: 40 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.6, y: 40 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <p className="text-5xl font-bold text-orange-400">{percent}%</p>
            <p className="text-orange-200">{result.score}/{result.total} correct</p>
            <h3 id="quiz-feedback-title" className={`text-2xl font-semibold ${passed ? "text-green-400" : "text-orange-300"}`}>
              {passed ? "Good job!" : "Keep at it!"}
            </h3>
            <button
              autoFocus
              onClick={onContinue}
              className="mt-2 px-6 py-2 rounded bg-orange-500 font-bold hover:bg-orange-400 hover:cursor-pointer"
            >
              Continue
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
