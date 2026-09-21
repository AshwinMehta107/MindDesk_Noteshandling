import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { useForm } from "react-hook-form";
import axios from "axios";
import { Link, useNavigate, useParams } from "react-router-dom";



function Edit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { handleSubmit, register, reset, formState: { errors, isSubmitting } } = useForm();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    axios.get(`http://localhost:3000/api/notes/${id}`)
      .then((response) => reset(response.data.note))
      .catch(() => setLoadError("Unable to load this note."))
      .finally(() => setLoading(false));
  }, [id, reset]);

  async function handleData(data) {
    try {
      setSubmitError("");
      await axios.put(`http://localhost:3000/api/notes/${id}`, data);
      navigate(`/note/${id}`);
    } catch {
      setSubmitError("Unable to update the note. Please try again.");
    }
  }

  if (loading) return <div className="bg-zinc-200 min-h-screen max-w-6xl mx-auto"><Navbar /><p className="p-4">Loading note...</p></div>;

  if (loadError) return <div className="bg-zinc-200 min-h-screen max-w-6xl mx-auto"><Navbar /><p className="p-4 text-red-600">{loadError}</p><Link className="p-4 text-blue-600" to="/">Back to notes</Link></div>;

  return (
    <div className="bg-zinc-200 min-h-screen max-w-6xl mx-auto">
      <Navbar />
      <h1>Create a note</h1>
      <form onSubmit = {handleSubmit(handleData)} className="flex flex-col gap-4 w-lg mx-auto my-12">
        <h1 className="tracking-tighter font-semibold text-xl">Edit a  Notes

        </h1>
        {submitError && <p className="text-sm text-red-600">{submitError}</p>}
        <div className="flex flex-col gap-2">
          <label htmlFor="title">Title</label>
          <input
          {...register("title", { required: "A title is required" })}
          className = "border border-zinc-700 px-4 py-2 rounded-xl text-sm"
          type="text"
           placeholder = "enter title"
          id = "title"
          />
          {errors.title && <p className="text-sm text-red-600">{errors.title.message}</p>}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="content">content</label>
          <textarea
          {...register("content", { required: "Content is required" })}
          className = "border border-zinc-700 px-4 py-2 rounded-xl text-sm"
           placeholder = "enter a content"
            id = "content"
          />
          {errors.content && <p className="text-sm text-red-600">{errors.content.message}</p>}

        </div>

        <button disabled={isSubmitting} className="bg-blue-500 px-4 py-2 text-white rounded-lg my-2 text-xs font-semibold w-fit disabled:opacity-50">
          {isSubmitting ? "Saving..." : "Save changes"}
        </button>



      </form>
    </div>
  );
};

export default Edit;
