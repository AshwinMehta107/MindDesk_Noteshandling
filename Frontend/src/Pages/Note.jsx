import { useEffect, useState } from 'react'
import Navbar from "../components/Navbar"
import axios from "axios"
import { Link, useNavigate, useParams } from 'react-router-dom';

const Note = () => {
    let params = useParams();
    const navigate = useNavigate();
    const [note, setNote] = useState(null);
    const [error, setError] = useState("");


    async function deleteNotes(){
       try {
         await axios.delete(`http://localhost:3000/api/notes/${params.id}`);
         navigate('/')
       } catch {
         setError("Unable to delete the note. Please try again.");
       }
    }

    useEffect(() => {
      axios.get(`http://localhost:3000/api/notes/${params.id}`)
        .then((response) => setNote(response.data.note))
        .catch(() => setError("Unable to load this note."));
    }, [params.id]);

    if (error) return <div className='w-6xl mx-auto tracking-tighter'><Navbar /><p className="p-4 text-red-600">{error}</p><Link className="p-4 text-blue-600" to="/">Back to notes</Link></div>;

    if (!note) return <div className='w-6xl mx-auto tracking-tighter'><Navbar /><p className="p-4">Loading note...</p></div>;

    return (
    <div className='w-6xl mx-auto  tracking-tighter'>
        <Navbar/>
        <Link className = "bg-blue-500 px-4 py-2 rounded-lg my-6 block w-fit text-white" to = {'/'}> Back</Link>
        {/* <h1>Notes Detail - {params.id}</h1> */}

        <h1 className='text-4xl font-semibold tracking-tighter my-4'>{note.title}</h1>
        <p className='text-3xl'>{note.content}</p>


       <div className='flex items-center gap-4 my-5'>

        <button
        onClick={() => navigate(`/edit/${params.id}`)}
        className='bg-blue-500 px-4 py-2 text-white rounded-lg'>
        Edit
        </button>
        

        <button onClick  = {deleteNotes}  className='bg-red-500 px-4 py-2 text-white rounded-lg'>
        Delete
        </button>

    </div>
    </div>
  )
}

export default Note
