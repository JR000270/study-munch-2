import { useOutletContext, Link } from 'react-router-dom';
import { useState } from 'react';
import { getQuiz, getAttempt, submitAttempt } from '../api';
import QuizList from './quiz/quiz_list';
import QuizDetail from './quiz/quiz_detail';
import QuizTaker from './quiz/quiz_taker';
import AttemptReview from './quiz/attempt_review';
import FeedbackOverlay from './quiz/feedback_overlay';

// Page controller: decides which quiz view to show. Each view loads and manages its own data.
//   no quiz selected        -> QuizList
//   quiz selected           -> QuizDetail
//   taking the quiz         -> QuizTaker
//   reviewing an attempt    -> AttemptReview
export default function Quizzes() {
  const { topic } = useOutletContext();

  const [quiz, setQuiz] = useState(null);          // selected quiz summary { id, name, num_questions }
  const [taking, setTaking] = useState(null);      // full quiz being taken (questions + options)
  const [review, setReview] = useState(null);      // attempt being reviewed
  const [feedback, setFeedback] = useState(null);  // { score, total } right after a submit
  const [error, setError] = useState("");

  if (!topic) {
    return <p className="text-orange-200">Pick a topic on <Link to="/home" className="underline">Home</Link> first.</p>;
  }

  //start (or retake) the selected quiz: fetch its questions, then switch to the taker
  async function startQuiz() {
    setError("");
    try {
      const full = await getQuiz(quiz.id);
      setReview(null);
      setTaking(full);
    } catch (err) {
      setError(err.message);
    }
  }

  //open a past attempt in review mode
  async function openAttempt(a) {
    setError("");
    try {
      setReview(await getAttempt(a.id));
    } catch (err) {
      setError(err.message);
    }
  }

  //grade and save the attempt, then go back to the quiz page and show the score pop-up
  async function handleSubmit(answers) {
    setError("");
    try {
      const result = await submitAttempt(taking.id, answers);
      setTaking(null);
      setFeedback(result);
    } catch (err) {
      setError(err.message);   // stay in the quiz so the answers aren't lost
    }
  }

  let view;
  if (taking) {
    view = <QuizTaker key={taking.id} quiz={taking} onQuit={() => setTaking(null)} onSubmit={handleSubmit} />;
  } else if (review) {
    view = <AttemptReview key={review.id} attempt={review} onBack={() => setReview(null)} onRetake={startQuiz} />;
  } else if (quiz) {
    view = <QuizDetail key={quiz.id} quiz={quiz} onBack={() => setQuiz(null)} onTake={startQuiz} onOpenAttempt={openAttempt} />;
  } else {
    view = <QuizList key={topic.id} topic={topic} onSelect={setQuiz} />;
  }

  return (
    <>
      {error && <p className="text-red-400 mb-2">{error}</p>}
      {view}
      <FeedbackOverlay result={feedback} onContinue={() => setFeedback(null)} />
    </>
  );
}
