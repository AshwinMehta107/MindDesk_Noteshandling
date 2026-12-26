import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { Session } from "../session";
import api from "../api";
import GoogleLogin from "../components/GoogleLogin";
import "./Auth.css";

export default function Auth({ signup = false, forgot = false }) {
  const { setUser, emailEnabled } = useContext(Session);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [visible, setVisible] = useState(false);
  const [sent, setSent] = useState(false);
  const [done, setDone] = useState(false);
  const needsCode = forgot || (signup && emailEnabled);
  const login = !forgot && !signup;

  async function submit(event) {
    event.preventDefault();
    const credentials = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    setPending(true);
    try {
      if (needsCode && !sent) {
        await api.post("/auth/code", { email: credentials.email, purpose: forgot ? "reset" : "signup" });
        setSent(true);
      } else if (forgot) {
        await api.post("/auth/reset", credentials);
        setDone(true);
      } else {
        const { data } = await api.post(signup ? "/auth/signup" : "/auth/login", credentials);
        setUser(data.user);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Couldn’t connect. Please try again.");
    } finally {
      setPending(false);
    }
  }

  const heading = forgot ? "Reset password" : signup ? "Create your account" : "Welcome back";
  const label = needsCode && !sent ? "Send email code" : forgot ? "Reset password" : signup ? "Create account" : "Log in";
  return (
    <main className="auth-page">
      <div className="auth-layout">
        <aside className="cover">
          <div className="brand"><span className="brand-mark" />MINO</div>
          <img src="/notebook.svg" alt="" />
          <p>A little space for<br />your <em>big ideas.</em></p>
        </aside>
      <form className="auth-card form-card" onSubmit={submit}>
        <div className="brand"><span className="brand-mark" />MINO</div>
        <h1>{heading}</h1>
        {done ? <p>Password updated. You can log in now.</p> :
          forgot && !emailEnabled ? <p>Password reset is unavailable until email delivery is configured.</p> :
          <>
            <p>{sent ? "Enter the six-digit code sent to your email. It expires in 10 minutes." :
              forgot ? "Enter your account email to receive a reset code." :
              signup ? "Save your notes in a private workspace." : "Log in to open your notes."}</p>
            {signup && <div className="form-group">
              <label htmlFor="name">Full name</label>
              <input id="name" name="name" autoComplete="name" placeholder="Enter your full name" required maxLength={80} />
            </div>}
            <div className="form-group">
              <label htmlFor="email">Email address</label>
              <input id="email" type="email" name="email" autoComplete="email" readOnly={sent}
                placeholder="you@example.com" required maxLength={254} />
            </div>
            {sent && <div className="form-group">
              <label htmlFor="code">Email code</label>
              <input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" required />
              <button type="button" className="text-btn" onClick={() => setSent(false)}>Change email or request another code</button>
            </div>}
            {(!forgot || sent) && <div className="form-group">
              <label htmlFor="password">{forgot ? "New password" : "Password"}</label>
              <div className="password-field">
                <input id="password" type={visible ? "text" : "password"} name="password"
                  minLength={8} maxLength={128} required placeholder={login ? "Enter your password" : "At least 8 characters"}
                  autoComplete={login ? "current-password" : "new-password"} />
                <button type="button" onClick={() => setVisible(!visible)}>{visible ? "Hide" : "Show"}</button>
              </div>
              {login && <Link to="/forgot">Forgot password?</Link>}
            </div>}
            {error && <div role="alert">{error}</div>}
            <button className="primary-button" disabled={pending}>{pending ? "Please wait…" : label}</button>
            {!forgot && <GoogleLogin />}
          </>}
        <footer>
          {signup ? "Already have an account? " : login ? "New to MINO? " : ""}
          <Link to={login ? "/signup" : "/login"}>{login ? "Sign up" : "Log in"}</Link>
        </footer>
      </form>
      </div>
    </main>
  );
}
