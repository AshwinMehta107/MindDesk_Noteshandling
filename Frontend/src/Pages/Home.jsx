import Icon from "../components/Icon";
import { useContext, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Session } from "../session";
import api from "../api";
import Navbar from "../components/Navbar";
import Profile from "../components/Profile";
import Cards from "../components/cards";

const headings = { pinned: "Pinned", archived: "Archive", trash: "Trash", folders: "Folders" };

export default function Home() {
  const { user, setUser } = useContext(Session);
  const [params, setParams] = useSearchParams();
  const view = params.get("view") || "";
  const folder = params.get("folder") || "";
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const controller = new AbortController();
    api.get("/notes", { signal: controller.signal })
      .then(({ data }) => setNotes(data))
      .catch(() => { if (!controller.signal.aborted) setError("Unable to load notes."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  async function addFolder(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const name = form.elements.folder.value.trim();
    try {
      const { data } = await api.post("/auth/folders", { name });
      setUser(data.user);
      form.reset();
      setParams({ folder: name });
      setError("");
    } catch (err) { setError(err.response?.data?.message || "Couldn’t create folder."); }
  }

  async function update(id, fields, permanent = false) {
    if (permanent && !window.confirm("Permanently delete this note? This cannot be undone.")) return;
    try {
      const path = "/notes/" + id;
      const { data } = fields ? await api.put(path, fields) : await api.delete(path, { params: { permanent } });
      setNotes(list => permanent ? list.filter(n => n._id !== id) : list.map(n => n._id === id ? data : n));
      setError("");
    } catch { setError("Couldn’t update this note. Try again."); }
  }

  const status = ["archived", "trash"].includes(view) ? view : "active";
  const matches = notes.filter(n => n.status === status && (view !== "pinned" || n.pinned) &&
    (!folder || n.folder === folder) && (!category || n.category === category) &&
    [n.title, n.content, n.category, n.folder].some(value => value?.toLowerCase().includes(search.trim().toLowerCase())))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || new Date(b.updatedAt) - new Date(a.updatedAt));
  const categories = [...new Set(notes.map(n => n.category).filter(Boolean))].sort();

  return <div className="app-shell"><main className="workspace">
    <Navbar />
    <section className="content">
      <header className="topbar"><h1>{headings[view] || "My notes"}</h1><Profile /></header>
      <div className="panel">
        <div className="toolbar">
          <div className="search-box"><Icon name="search" />
          <input className="search" type="search" aria-label="Search notes" placeholder="Search notes…" value={search}
            onChange={e => setSearch(e.target.value)} /></div>
          <select aria-label="Filter category" value={category} onChange={e => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {categories.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        {(!view || view === "folders") && <section>
          <div className="toolbar">
            <h2 className="section-heading">Folders</h2>
            <form onSubmit={addFolder} className="add-directory">
              <input aria-label="New folder name" name="folder" maxLength={50} required placeholder="New folder name" />
              <button className="secondary-button">+ Add folder</button>
            </form>
          </div>
          <div className="folder-grid">
            {user.folders?.map(name => <button key={name} className="folder-card" aria-pressed={folder === name}
              onClick={() => setParams(folder === name ? {} : { folder: name })}>
              <Icon name="folder" /><strong>{name}</strong>
              <span>{notes.filter(n => n.folder === name && n.status === "active").length} notes</span>
            </button>)}
          </div>
        </section>}
        <div className="notes-heading">
          <h2 className="section-heading">{folder || "Notes"} · {matches.length}</h2>
          {(folder || category || search) && <button className="text-btn" onClick={() => {
            setSearch(""); setCategory(""); setParams(view ? { view } : {});
          }}>Clear filters</button>}
        </div>
        {error && <p role="alert">{error}</p>}
        <div className="note-grid">
          {matches.map(note => <Cards key={note._id} data={note} change={fields => update(note._id, fields)}
            remove={permanent => update(note._id, null, permanent)} />)}
          {!matches.length && !error && <p className="empty-notes">{loading ? "Loading…" : "No notes in this view."}</p>}
          {status === "active" && <Link className="add-folder" to={"/create?" + new URLSearchParams({ folder, category })}>
            <strong>+</strong>New note
          </Link>}
        </div>
      </div>
    </section>
  </main></div>;
}
