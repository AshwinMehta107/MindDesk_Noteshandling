import { Link } from "react-router-dom";

export default function Cards({ data, change, remove }) {
  const trash = data.status === "trash";
  const archived = data.status === "archived";
  return <article className="note-card">
    <Link to={"/note/" + data._id}>
      <span className="note-date">{new Date(data.updatedAt || data.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
      <h3>{data.pinned && "★ "}{data.title}</h3>
      <p className="note-copy">{data.content}</p>
      <small>{[data.folder, data.category].filter(Boolean).join(" · ")}</small>
    </Link>
    <div className="actions">
      {!trash && <button onClick={() => change({ pinned: !data.pinned })}>{data.pinned ? "Unpin" : "Pin"}</button>}
      <button onClick={() => change({ status: trash || archived ? "active" : "archived" })}>
        {trash ? "Restore" : archived ? "Unarchive" : "Archive"}
      </button>
      <button onClick={() => remove(trash)}>{trash ? "Delete forever" : "Trash"}</button>
    </div>
  </article>;
}
