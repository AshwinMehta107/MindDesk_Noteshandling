import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";
import Cards from "../components/cards";

const folders = [["📁", "Movie Review"], ["📂", "Class Notes"], ["📁", "Book Lists"]];
function Home() {
  const [notes, setNotes] = useState([]); const [error, setError] = useState("");
  useEffect(() => { axios.get("http://localhost:3000/api/notes").then(r => setNotes(r.data)).catch(() => setError("Unable to load notes. Make sure the backend is running.")); }, []);
  return <div className="app-shell"><main className="workspace"><Navbar /><section className="content">
    <header className="topbar"><h1>MY NOTES</h1><input className="search" placeholder="⌕  Search" /><div className="profile"><span>Sayef mahmud</span><span className="avatar">SM</span><button className="menu">≡</button></div></header>
    <div className="panel"><section id="folders"><h2 className="section-heading">Recent Folders</h2><div className="tabs"><span>Today</span><span className="active">This Week</span><span>This Month</span></div><div className="folder-grid">{folders.map(([icon, name]) => <article className="folder-card" key={name}><span className="folder-icon">{icon}</span><span className="dots">···</span><h3>{name}</h3><p>12/12/2021</p></article>)}<Link to="/create" className="add-folder"><strong>▣</strong>New folder</Link></div></section>
      <section><div className="notes-heading"><div><h2 className="section-heading">My Notes</h2><div className="tabs"><span className="active">Today</span><span>This Week</span><span>This Month</span></div></div><span className="tabs">◀ &nbsp; December 2021 &nbsp; ▶</span></div><div className="note-grid">{error ? <p className="empty-notes api-error">{error}</p> : notes.map(note => <Cards key={note._id} data={note} />)}{!error && notes.length === 0 && <p className="empty-notes">No notes yet. Create your first one.</p>}<Link to="/create" className="note-card new-card"><strong>▣</strong>New Note</Link></div></section>
    </div></section></main></div>;
}
export default Home;
