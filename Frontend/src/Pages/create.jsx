import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Profile from "../components/Profile";
import Organization from "../components/Organization";
import api from "../api";

export default function Create() {
  const [params] = useSearchParams();
  const { handleSubmit, register, formState: { isSubmitting } } = useForm({
    defaultValues: { folder: params.get("folder") || "", category: params.get("category") || "" },
  });
  const navigate = useNavigate();
  const [error, setError] = useState("");
  async function save(data) {
    try {
      await api.post("/notes", data);
      navigate("/");
    } catch { setError("Check your note fields and try again."); }
  }
  return <div className="app-shell"><main className="workspace"><Navbar />
    <section className="content">
      <header className="topbar"><h1>New note</h1><Profile /></header>
      <div className="form-page">
        <Link to="/" className="back-link">← Back to notes</Link>
        <form className="form-card" onSubmit={handleSubmit(save)}>
          <h2>Capture a thought</h2>
          <p>A small place for your big ideas.</p>
          {error && <div role="alert">{error}</div>}
          <div className="form-group">
            <label htmlFor="title">Title</label>
            <input id="title" required placeholder="Give your note a title" {...register("title")} />
            <label htmlFor="content">Your note</label>
            <textarea id="content" required placeholder="Start writing..." {...register("content")} />
          </div>
          <Organization register={register} />
          <button className="primary-button" disabled={isSubmitting}>{isSubmitting ? "Creating…" : "Create note"}</button>
        </form>
      </div>
    </section>
  </main></div>;
}
