const Notes = require("../models/Notes");
const mongoose = require("mongoose");

function fields(req) {
  const data = {};
  for (const field of ["title", "content", "category", "folder"]) {
    const value = req.body[field];
    if (value === undefined) continue;
    if (typeof value !== "string") return null;
    data[field] = value.trim();
  }
  if (data.folder && !req.account.folders.includes(data.folder)) return null;
  if (data.category?.length > 50 || data.title === "" || data.content === "") return null;
  if (typeof req.body.pinned === "boolean") data.pinned = req.body.pinned;
  if (["active", "archived", "trash"].includes(req.body.status)) data.status = req.body.status;
  return data;
}

exports.getAllNotes = async (req, res) => {
  res.json(await Notes.find({ owner: req.userId }).sort({ pinned: -1, updatedAt: -1 }));
};

exports.createNote = async (req, res) => {
  const data = fields(req);
  if (!data?.title || !data.content) return res.status(400).json({ message: "Check your note fields." });
  const note = await Notes.create({ ...data, owner: req.userId });
  res.status(201).json({ note });
};

function byOwner(handler) {
  return async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid note id" });
    const filter = { _id: req.params.id, owner: req.userId };
    const result = await handler(req, filter);
    if (!result) return res.status(404).json({ message: "Note not found" });
    res.json(result);
  };
}

exports.getNotesById = byOwner(async (req, filter) => {
  const note = await Notes.findOne(filter);
  return note && { note };
});

exports.editNote = byOwner(async (req, filter) => {
  const data = fields(req);
  if (!data || !Object.keys(data).length) {
    const error = new Error("Check your note fields.");
    error.status = 400;
    throw error;
  }
  return Notes.findOneAndUpdate(filter, { $set: data }, { returnDocument: "after", runValidators: true });
});

exports.deleteNote = byOwner(async (req, filter) => {
  if (req.query.permanent === "true") {
    return Notes.findOneAndDelete({ ...filter, status: "trash" });
  }
  return Notes.findOneAndUpdate(filter, { $set: { status: "trash" } }, { returnDocument: "after" });
});
