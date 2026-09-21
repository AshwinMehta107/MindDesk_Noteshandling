import Navbar from "../components/Navbar";
import { useForm } from "react-hook-form";
import axios from "axios";
import { useNavigate } from "react-router-dom";



const Create = () => {

    const { handleSubmit, register, formState: { errors, isSubmitting } } = useForm();
    const navigate = useNavigate();

    async function handleData(data){
    try {
      await axios.post("http://localhost:3000/api/notes", data)
      navigate('/')
    } catch (error) {
      console.error("Failed to create note:", error);
    }
  }

  return (
    <div className="bg-zinc-200 min-h-screen max-w-6xl mx-auto">
      <Navbar />
      <h1>Create a note</h1>
      <form onSubmit = {handleSubmit(handleData)} className="flex flex-col gap-4 w-lg mx-auto my-12">
        <h1 className="tracking-tighter font-semibold text-xl">Add a new Notes

        </h1>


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
          {isSubmitting ? "Creating..." : "Create note"}
        </button>



      </form>
    </div>
  );
};

export default Create;
