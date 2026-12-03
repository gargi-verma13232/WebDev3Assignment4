const express = require("express");
const { ObjectId } = require("mongodb");
const authenticate = require("../middleware/auth");
const { getDB } = require("../config/db");
const events = require("../events/appEvents");

const router = express.Router();
router.use(authenticate);

function validId(id) {
  return ObjectId.isValid(id);
}

router.post("/", async (req, res, next) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: "title and content are required" });
    }

    const note = {
      title: String(title).trim(),
      content: String(content),
      owner: req.user.userId,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await getDB().collection("notes").insertOne(note);
    note._id = result.insertedId;
    events.emit("note:created", {
      noteId: note._id.toString(),
      userId: req.user.userId
    });

    return res.status(201).json({ message: "Note created", note });
  } catch (error) {
    next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const notes = await getDB().collection("notes")
      .find({ owner: req.user.userId })
      .sort({ createdAt: -1 })
      .toArray();
    res.json({ notes });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid note ID" });
    const note = await getDB().collection("notes").findOne({
      _id: new ObjectId(req.params.id),
      owner: req.user.userId
    });
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json({ note });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid note ID" });
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: "title and content are required" });
    }

    const result = await getDB().collection("notes").findOneAndUpdate(
      { _id: new ObjectId(req.params.id), owner: req.user.userId },
      {
        $set: {
          title: String(title).trim(),
          content: String(content),
          updatedAt: new Date()
        }
      },
      { returnDocument: "after" }
    );

    if (!result) return res.status(404).json({ message: "Note not found" });
    res.json({ message: "Note updated", note: result });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid note ID" });
    const result = await getDB().collection("notes").deleteOne({
      _id: new ObjectId(req.params.id),
      owner: req.user.userId
    });
    if (!result.deletedCount) return res.status(404).json({ message: "Note not found" });
    res.json({ message: "Note deleted" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
