import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <div className="max-w-6xl mx-auto px-4 tracking-tighter py-4 flex items-center justify-between">

        <h1 className="font-semibold text-xl">Code ki pathshala</h1>
        
        <div className="flex gap-6">
    <Link to="/">Home</Link>
    <Link to="/create">Add a note</Link>
        </div>
    </div>
  )
}

export default Navbar
