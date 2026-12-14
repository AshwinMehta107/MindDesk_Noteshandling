import { Link } from "react-router-dom";
function Cards({ data }) {
  const date = data.createdAt ? new Date(data.createdAt).toLocaleDateString("en-GB") : "Today";
  return <Link to={`/note/${data._id}`} className="note-card">
    <span className="note-date">{date}</span><span className="note-action">↗</span>
    <h3>{data.title}</h3><p className="note-copy">{data.content}</p><span className="note-footer">◷ &nbsp; just now</span>
  </Link>;
}
export default Cards;
