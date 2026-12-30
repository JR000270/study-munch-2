// Shared quiz helpers. Kept in a .js file (not .jsx) because it exports plain values, not components.

export const PASS_MARK = 80;          // a score at or above this gets the "Good job!" feedback
export const LETTERS = ["A", "B", "C", "D"];

// Quiz depth choices, in order. `shape` draws a cookie with that much bitten off (60x60 viewBox).
// `value` must match the backend's DEPTHS keys (services/quizzes.py);
// the server decides the real numbers, these hints are just for the user.
export const QUIZ_DEPTHS = [
  { value: "quick", label: "Nibble", shape: "M30 4 A26 26 0 1 0 56 30 A8 8 0 0 1 43 20 A9 9 0 0 1 30 4 Z",
    hint: "Up to 10 questions, skims your files. Light on your token budget." },
  { value: "standard", label: "Bite", shape: "M30 4 A26 26 0 1 0 52 44 A9 9 0 0 1 38 38 A9 9 0 0 1 32 24 A9 9 0 0 1 30 4 Z",
    hint: "Up to 20 questions, reads about half of each file." },
  { value: "deep", label: "Devour", shape: "M14 9 A26 26 0 1 0 47 50 A8 8 0 0 1 34 48 A9 9 0 0 1 24 36 A9 9 0 0 1 16 24 A9 9 0 0 1 14 9 Z",
    hint: "Up to 40 questions, reads most of each file. Uses a big share of your monthly budget." },
];
export const DEFAULT_DEPTH_INDEX = 1;   // standard

// score out of total -> whole-number percent (0 when the quiz has no questions)
export const toPercent = (score, total) => (total ? Math.round((score / total) * 100) : 0);
