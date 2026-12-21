import { useContext, useState } from "react";
import { Session } from "../session";
import api from "../api";
import { Link } from "react-router-dom";

export default function Profile() {
  const { user, setUser } = useContext(Session);
  const displayName = user.name || user.email;
  const [failed, setFailed] = useState(false);

  async function logout() {
    try {
      await api.post("/auth/logout", {});
      setUser(null);
    } catch {
      setFailed(true);
    }
  }

  return (
    <div className="profile">
      <Link className="profile-link" to="/profile" aria-label="Edit profile">
        <span className="account-email" title={user.email}>{displayName}</span>
        {user.photo ? <img className="avatar" src={user.photo} alt="" /> :
          <span className="avatar">{displayName[0].toUpperCase()}</span>}
      </Link>
      <button className="secondary-button" onClick={logout}>
        {failed ? "Retry logout" : "Log out"}
      </button>
    </div>
  );
}
