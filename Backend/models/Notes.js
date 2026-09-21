const mongoose = require("mongoose");

const NotesSchema = new mongoose.Schema({
    title : String,
    content : String,
},{
    timestamps : true
});



const Notes = mongoose.model("Notes", NotesSchema);

module.exports = Notes;

// Mongoose.Schema();
// Mongoose.model();