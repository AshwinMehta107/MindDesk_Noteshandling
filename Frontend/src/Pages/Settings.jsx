import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { Session } from "../session";
import api from "../api";

async function thumbnail(file) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5000000)
    throw new Error("Choose a PNG, JPEG or WebP under 5 MB.");
  const image = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const side = Math.min(image.width, image.height);
  canvas.getContext("2d").drawImage(image, (image.width-side)/2, (image.height-side)/2, side, side, 0, 0, 256, 256);
  image.close();
  return canvas.toDataURL("image/jpeg", 0.88);
}

export default function Settings() {
  const { user, setUser, emailEnabled } = useContext(Session);
  const [photo, setPhoto] = useState(user.photo || "");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function run(action) {
    setBusy(true);
    setMessage("");
    try { await action(); }
    catch (err) { setMessage(err.response?.data?.message || err.message); }
    finally { setBusy(false); }
  }

  function save(event) {
    event.preventDefault();
    const name = event.target.elements.name.value;
    run(async () => {
      const { data } = await api.put("/auth/profile", { name, photo });
      setUser(data.user);
      setMessage("Profile saved.");
    });
  }

  function verify(event) {
    event.preventDefault();
    const code = event.target.elements.code?.value;
    run(async () => {
      if (sent) {
        const { data } = await api.post("/auth/verify", { code });
        setUser(data.user);
      } else {
        await api.post("/auth/code", { email: user.email, purpose: "verify" });
        setSent(true);
      }
    });
  }

  return <main className="auth-page">
    <section className="form-card auth-card">
      <Link className="back-link" to="/">← Back to notes</Link>
      <h1>Your profile</h1>
      <p>{user.email} · {user.verified ? "Verified" : "Unverified"}</p>
      <form onSubmit={save}>
        {photo && <div className="profile-link"><img src={photo} alt="Profile preview" width="72" height="72" />
          <button className="text-btn" type="button" onClick={() => setPhoto("")}>Remove photo</button></div>}
        <div className="form-group">
          <label htmlFor="photo">Profile photo</label>
          <input id="photo" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy}
            onChange={e => { const file = e.target.files[0]; if (file) run(async () => setPhoto(await thumbnail(file))); }} />
          <label htmlFor="name">Full name</label>
          <input id="name" name="name" defaultValue={user.name} required maxLength={80} />
        </div>
        <button className="primary-button" disabled={busy}>Save changes</button>
      </form>
      {!user.verified && emailEnabled && <form className="form-group verify" onSubmit={verify}>
        {sent && <><label htmlFor="code">Email code</label>
          <input id="code" name="code" autoComplete="one-time-code" pattern="[0-9]{6}" required /></>}
        <button className="secondary-button" disabled={busy}>{sent ? "Confirm code" : "Verify email"}</button>
        {sent && <button className="text-btn" type="button" onClick={() => setSent(false)}>Request another code</button>}
      </form>}
      <div role="status">{message}</div>
    </section>
  </main>;
}
