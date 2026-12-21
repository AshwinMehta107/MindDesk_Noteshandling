import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Profile from "../components/Profile";
import Navbar from "../components/Navbar";
import api from "../api";

export default function Note() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [note, setNote] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get("/notes/" + id).then(r => setNote(r.data.note)).catch(() => setError("Couldn’t load this note."));
  }, [id]);
  async function change(fields) {
    try {
      if (fields) {
        const { data } = await api.put("/notes/" + id, fields);
        setNote(data);
      } else {
        await api.delete("/notes/" + id);
        navigate("/?view=trash");
      }
      setError("");
    } catch { setError("Couldn’t update this note."); }
  }
  return <div className="app-shell"><main className="workspace"><Navbar />
    <section className="content">
      <header className="topbar"><h1>My note</h1><Profile /></header>
      <div className="detail-page">
        <Link className="back-link" to="/">← Back to notes</Link>
        {error && <p role="alert">{error}</p>}
        {note ? <article className="detail-card">
          <p className="detail-meta">{[note.folder, note.category, note.status].filter(Boolean).join(" · ")}</p>
          <h2>{note.title}</h2><p className="detail-content">{note.content}</p>
          <div className="button-row">
            {note.status === "trash" ? <button className="primary-button" onClick={() => change({ status: "active" })}>Restore</button> :
              <>
                <Link className="primary-button" to={"/edit/" + id}>Edit note</Link>
                <button className="secondary-button" onClick={() => change({ pinned: !note.pinned })}>{note.pinned ? "Unpin" : "Pin"}</button>
                <button className="secondary-button" onClick={() => change({ status: note.status === "active" ? "archived" : "active" })}>
                  {note.status === "active" ? "Archive" : "Unarchive"}
                </button>
                <button className="danger-button" onClick={() => change()}>Move to trash</button>
              </>}
          </div>
        </article> : !error && "Loading…"}
      </div>
    </section>
  </main></div>;
}
