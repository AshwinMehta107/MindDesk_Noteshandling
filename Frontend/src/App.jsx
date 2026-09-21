import { BrowserRouter, Route, Routes } from "react-router-dom";
import Home from "./Pages/Home";
import Create from "./Pages/create";
import Edit from "./Pages/Edit";
import Note from "./Pages/Note";

function App() {

  return (
    <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/create" element={<Create />} />
          <Route path="/edit/:id" element={<Edit />} />
          <Route path="/note/:id" element={<Note/>}/>
        </Routes>
    </BrowserRouter>
  );
}

export default App;
