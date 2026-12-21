import { useContext, useEffect, useRef, useState } from "react";
import { Session } from "../session";
import api from "../api";

export default function GoogleLogin() {
  const { googleId, setUser } = useContext(Session);
  const target = useRef(null);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!googleId) return;
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onerror = () => setMessage("Google sign-in could not load.");
    script.onload = () => {
      if (!target.current) return;
      const google = window.google.accounts.id;
      google.initialize({
        client_id: googleId,
        callback: async ({ credential }) => {
          try {
            const { data } = await api.post("/auth/google", { credential });
            setUser(data.user);
          } catch (err) {
            setMessage(err.response?.data?.message || "Google login failed.");
          }
        },
      });
      google.renderButton(target.current, { theme: "outline", size: "large", text: "continue_with" });
    };
    document.head.appendChild(script);
    return () => script.remove();
  }, [googleId, setUser]);
  if (!googleId) return null;
  return <div className="google"><div ref={target} />{message && <div role="alert">{message}</div>}</div>;
}
