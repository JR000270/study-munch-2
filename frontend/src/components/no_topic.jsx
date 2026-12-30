import { Link } from 'react-router-dom';

// Shown on topic pages when no topic has been picked yet (e.g. opening /chat directly).
export default function NoTopic() {
  return <p>Pick a topic on <Link to="/home" className="munch-link">Home</Link> first.</p>;
}
