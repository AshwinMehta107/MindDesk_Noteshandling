import Icon from "./Icon";
import { Link, useLocation } from "react-router-dom";

const links = [
  ["", "notes", "My notes"], ["pinned", "pin", "Pinned"], ["folders", "folder", "Folders"],
  ["archived", "archive", "Archive"], ["trash", "trash", "Trash"],
];

export default function Navbar() {
  const { pathname, search } = useLocation();
  const view = new URLSearchParams(search).get("view") || "";
  return <aside className="sidebar">
    <Link to="/" className="brand"><span className="brand-mark" /> MINO</Link>
    <Link to="/create" className="new-note" aria-label="Add note"><span className="plus">+</span>New note</Link>
    <nav className="side-links">
      {links.map(([key, icon, label]) => <Link key={key} to={key ? "/?view=" + key : "/"}
        aria-label={label} title={label} aria-current={pathname === "/" && view === key ? "page" : undefined}>
        <Icon name={icon} /><span>{label}</span>
      </Link>)}
      <Link to="/profile" aria-label="Profile" title="Profile"><Icon name="user" /><span>Profile</span></Link>
    </nav>
  </aside>;
}
