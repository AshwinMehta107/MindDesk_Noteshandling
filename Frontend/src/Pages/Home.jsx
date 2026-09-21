import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Cards from "../components/cards";
import axios from "axios"


function Home() {


  const [notes, setNotes] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    axios.get("http://localhost:3000/api/notes")
      .then((response) => setNotes(response.data))
      .catch(() => setError("Unable to load notes. Make sure the backend is running."));
  }, []);


  return (
    <div className="bg-zinc-200 min-h-screen max-w-6xl mx-auto">
      <Navbar />
      <h1 className="my-4 text-3xl text-blue-600 font-bold tracking-tighter">Your notes</h1>

      {error && <p className="text-red-600">{error}</p>}

      <div className="grid grid-cols-3 gap-4">
       {
        notes.map(function(note){
          return <Cards key = {note._id} data = {note}/>
        })
       }
      </div>
      {!error && notes.length === 0 && <p>No notes yet. Create your first one.</p>}
    </div>
  )
}

export default Home
