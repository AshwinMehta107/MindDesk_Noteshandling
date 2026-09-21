const express = require("express");
const {
  getAllNotes,
  createNote,
  editNote,
  deleteNote,
  getNotesById,
} = require("../controllers/notes.controllers");



const router = express.Router();



router.route("/").get(getAllNotes).post(createNote);
router.route("/:id").put(editNote).delete(deleteNote).get(getNotesById);

module.exports = router;
