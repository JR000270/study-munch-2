import { useOutletContext } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { upload_source, list_sources, deleteSource } from '../api';
import ItemRow from './item_row';
import NoTopic from './no_topic';

export default function ContextFiles() {
  const { topic } = useOutletContext();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
      if (!topic) return;
      list_sources(topic.id)
        .then(setFiles)
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
  }, [topic?.id]);

  // function pick(t) {
  //      // optional: jump straight in. Remove this line to stay on Home.
  // }

  {/*adding context files to the topic*/}
  async function handleAdd(e) {
      e.preventDefault();
      if (!selectedFile) return;
      setError("");          // clear the last error before trying again
      setUploading(true);
      try {
        const created = await upload_source(topic.id, selectedFile);
        setFiles((prev) => [...prev, created]);   // add to the list without refetching
        setSelectedFile(null);
        fileInputRef.current.value = "";          // file inputs can't be reset via state
      } catch (err) {
        setError(err.message);  // the backend's "detail" text, e.g. "File too large"
      } finally {
        setUploading(false);
      }
  }
  
  //for deleting a file from the topic
  async function handleDelete(f) {
      if (!window.confirm(`Delete "${f.name}"?`)) return;
      setError("");
      try {
        await deleteSource(f.id);
        setFiles((prev) => prev.filter((x) => x.id !== f.id));   // remove from the list without refetching
      } catch (err) {
        setError(err.message);
      }
  }

  if (!topic) {
    {/*direct user back to home if they try to access this page without a topic selected*/}
    return <NoTopic />;
  }
  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-5">
      <h1 className="font-display text-3xl">Files</h1>
      {loading && <p>Loading...</p>}
      {!loading && files.length === 0 && <p className="text-lg">No files yet. Feed Munch your first one below.</p>}
      <ul>
        {files.map((f) => <ItemRow key={f.id} name={f.name} onDelete={() => handleDelete(f)} />)}
      </ul>

      <form onSubmit={handleAdd} className="flex flex-wrap items-center gap-3">
        {/*input for adding a new context file. `accept` only filters the picker; the backend still validates*/}
        <input
          ref={fileInputRef}
          type="file"
          aria-label="Choose a file"
          accept=".txt,.md,.pdf,.docx,.pptx,.jpeg,.jpg,.png"
          onChange={(e) => setSelectedFile(e.target.files[0] ?? null)}
          className="flex-1 basis-64 min-w-0 file:mr-3 file:min-h-11 file:px-4 file:rounded-md file:border file:border-solid file:border-ember file:bg-transparent file:text-cream file:font-semibold file:cursor-pointer"
        />
        <button disabled={!selectedFile || uploading} className="munch-btn">
          {uploading ? "Uploading..." : "Feed Munch this file"}
        </button>
      </form>
      {error && <p role="alert" className="text-red-300">{error}</p>}
    </div>
  );
}
