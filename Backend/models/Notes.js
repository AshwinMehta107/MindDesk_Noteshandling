const mongoose = require("mongoose");

const NotesSchema = new mongoose.Schema({
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title : String,
    folder: { type: String, default: "", maxlength: 50 },
    category: { type: String, default: "", maxlength: 50 },
    pinned: { type: Boolean, default: false },
    status: { type: String, enum: ["active", "archived", "trash"], default: "active" },
    content : String,
},{
    timestamps : true
});



const Notes = mongoose.model("Notes", NotesSchema);

module.exports = Notes;

// Mongoose.Schema();
// Mongoose.model();
