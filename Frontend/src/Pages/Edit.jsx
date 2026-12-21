import Profile from "../components/Profile";
import Organization from "../components/Organization";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import api from "../api";
import { Link, useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
function Edit() {
  const { id } = useParams(),
    navigate = useNavigate(),
    {
      handleSubmit,
      register,
      reset,
      formState: { errors, isSubmitting },
    } = useForm(),
    [loading, setLoading] = useState(true),
    [loadError, setLoadError] = useState(""),
    [submitError, setSubmitError] = useState("");
  useEffect(() => {
    api
      .get(`/notes/${id}`)
      .then((r) => reset(r.data.note))
      .catch(() => setLoadError("Unable to load this note."))
      .finally(() => setLoading(false));
  }, [id, reset]);
  const save = async (data) => {
    try {
      setSubmitError("");
      const { title, content, folder, category } = data;
      await api.put(`/notes/${id}`, { title, content, folder, category });
      navigate(`/note/${id}`);
    } catch {
      setSubmitError("Unable to update the note. Please try again.");
    }
  };
  return (
    <div className='app-shell'>
      <main className='workspace'>
        <Navbar />
        <section className='content'>
          <header className='topbar'>
            <h1>EDIT NOTE</h1>
          <Profile /></header>
          <div className='form-page'>
            <Link className='back-link' to={`/note/${id}`}>
              ← Back to note
            </Link>
            <form className='form-card' onSubmit={handleSubmit(save)}>
              <h2>{loading ? "Loading note..." : "Refine your thought"}</h2>
              <p>Make it clear, make it yours.</p>
              {loadError && <p className='api-error'>{loadError}</p>}
              {submitError && <p className='api-error'>{submitError}</p>}{" "}
              {!loading && !loadError && (
                <>
                  <div className='form-group'>
                    <label>Title</label>
                    <input
                      {...register("title", {
                        required: "A title is required",
                      })}
                    />
                    {errors.title && (
                      <p className='field-error'>{errors.title.message}</p>
                    )}
                  </div>
                  <div className='form-group'>
                    <label>Your note</label>
                    <textarea
                      {...register("content", {
                        required: "Content is required",
                      })}
                    />
                    {errors.content && (
                      <p className='field-error'>{errors.content.message}</p>
                    )}
                  </div>
                  <Organization register={register} />
                  <button className='primary-button' disabled={isSubmitting}>
                    {isSubmitting ? "Saving..." : "Save changes"}
                  </button>
                </>
              )}
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
export default Edit;
