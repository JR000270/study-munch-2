// Shared quiz helpers. Kept in a .js file (not .jsx) because it exports plain values, not components.

export const PASS_MARK = 80;          // a score at or above this gets the "Good job!" feedback
export const LETTERS = ["A", "B", "C", "D"];

// Quiz depth slider stops, in order. `value` must match the backend's DEPTHS keys (services/quizzes.py);
// the server decides the real numbers, these hints are just for the user.
export const QUIZ_DEPTHS = [
  { value: "quick",    label: "Quick",    hint: "Up to 10 questions, skims your files. Light on your token budget." },
  { value: "standard", label: "Standard", hint: "Up to 20 questions, reads about half of each file." },
  { value: "deep",     label: "Deep",     hint: "Up to 40 questions, reads most of each file. Uses a big share of your monthly budget." },
];
export const DEFAULT_DEPTH_INDEX = 1;   // standard

// score out of total -> whole-number percent (0 when the quiz has no questions)
export const toPercent = (score, total) => (total ? Math.round((score / total) * 100) : 0);
