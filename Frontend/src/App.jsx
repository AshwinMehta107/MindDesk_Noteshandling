import Icon from "./components/Icon";
import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Home from "./Pages/Home";
import Create from "./Pages/create";
import Edit from "./Pages/Edit";
import Note from "./Pages/Note";
import Auth from "./Pages/Auth";
import Settings from "./Pages/Settings";
import "./workspace.css";
import api from "./api";
import { Session } from "./session";

function App() {
  const [user, setUser] = useState(null);
  const [providers, setProviders] = useState({});
  const [dark, setDark] = useState(() => localStorage.getItem("mino-theme") === "dark");
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("mino-theme", dark ? "dark" : "light");
  }, [dark]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const interceptor = api.interceptors.response.use(undefined, error => {
      if (error.response?.status === 401) setUser(null);
      return Promise.reject(error);
    });
    api.get("/auth/me", { signal: controller.signal, timeout: 10000 })
      .then(({ data }) => {
        setProviders({ emailEnabled: data.emailEnabled, googleId: data.googleId });
        setUser(data.user);
      })
      .catch(() => { if (!controller.signal.aborted) setOffline(true); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => {
      controller.abort();
      api.interceptors.response.eject(interceptor);
    };
  }, []);

  if (loading) return <main className="app-shell">Opening MINO…</main>;
  if (offline) return (
    <main className="app-shell">
      <div className="form-card">
        <h2>Couldn’t reach the notes server</h2>
        <button className="primary-button" onClick={() => window.location.reload()}>Try again</button>
      </div>
    </main>
  );

  return (
    <Session.Provider value={{ user, setUser, ...providers }}>
      <button className="theme" aria-label={dark ? "Use light mode" : "Use dark mode"} onClick={() => setDark(!dark)}>
        <Icon name={dark ? "sun" : "moon"} />
      </button>
      <BrowserRouter>
        <Routes>
          {user ? <>
            <Route path="/" element={<Home />} />
            <Route path="/profile" element={<Settings />} />
            <Route path="/create" element={<Create />} />
            <Route path="/edit/:id" element={<Edit />} />
            <Route path="/note/:id" element={<Note />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </> : <>
            <Route path="/login" element={<Auth key="login" />} />
            <Route path="/signup" element={<Auth key="signup" signup />} />
            <Route path="/forgot" element={<Auth key="forgot" forgot />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </>}
        </Routes>
      </BrowserRouter>
    </Session.Provider>
  );
}

export default App;
