import { Link } from "react-router-dom";

const Navbar = () => <aside className="sidebar">
  <Link to="/" className="brand"><span className="brand-mark" /> MINO</Link>
  <Link to="/create" className="new-note"><span className="plus">+</span>Add new</Link>
  <div className="color-dots"><span /><span /><span /></div>
  <nav className="side-links">
    <Link to="/"><span className="side-icon">▧</span><span>My notes</span></Link>
    <a href="#folders"><span className="side-icon">▤</span><span>Folders</span></a>
    <a href="#archive"><span className="side-icon">□</span><span>Archive</span></a>
  </nav>
  <div className="upgrade">Keep every thought in one calm place.<button>Upgrade pro</button></div>
</aside>;
export default Navbar;
