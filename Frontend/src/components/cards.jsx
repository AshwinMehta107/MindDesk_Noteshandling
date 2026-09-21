import { Link } from "react-router-dom";

function Cards({ data }) {
  return (
    <div className="bg-white p-4 rounded-xl">
      <h1 className="text-lg font-semibold">{data.title}</h1>

      <Link
        to = {`/note/${data._id}`}
        className="bg-blue-500 px-4 py-2 text-white rounded-lg my-2 text-xs font-semibold inline-block"
      >
        View Notes
      </Link>
    </div>
  );
}

export default Cards;


