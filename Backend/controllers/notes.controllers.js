const Notes = require("../models/Notes");
const mongoose = require("mongoose");



exports.getAllNotes = async (req, res, next) => {
  try {
    const notes = await Notes.find().sort({ createdAt: -1 });
    res.status(200).json(notes);
  } catch (error) {
    next(error);
  }
};

exports.getNotesById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid note id" });
    }

    const note = await Notes.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    res.status(200).json({
      message: "Note fetched successfully",
      note: note,
    });
  } catch (error) {
    next(error);
  }
};


exports.createNote = async (req, res, next) => {
  try {
    const createNote = await Notes.create({
      title: req.body.title,
      content: req.body.content,
    });

    res.status(201).json({
      message: "Note created successfully",
      note: createNote,
    });
  } catch (error) {
    next(error);
  }
};



exports.editNote = async (req, res, next) => {
  try {
    const note = await Notes.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    res.status(200).json(note);
  } catch (error) {
    next(error);
  }
};




exports.deleteNote = async (req, res, next) => {
  try {
    const note = await Notes.findByIdAndDelete(req.params.id);

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    res.status(200).json({ message: "Note deleted successfully", note });
  } catch (error) {
    next(error);
  }
};
