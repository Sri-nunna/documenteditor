// ============================================================
//  server/routes/documents.js
//  Full CRUD for documents + sharing
// ============================================================

const express  = require("express");
const Document = require("../models/Document");
const User     = require("../models/User");
const { protect } = require("../middleware/auth");

const router = express.Router();

// All routes require authentication
router.use(protect);

// ── GET all documents for current user ───────────────────
router.get("/", async (req, res) => {
  try {
    // Documents owned by user OR user is a collaborator
    const docs = await Document.find({
      $or: [
        { owner: req.user._id },
        { "collaborators.user": req.user._id },
      ],
    })
      .populate("owner", "name email color")
      .populate("lastEditedBy", "name")
      .sort({ updatedAt: -1 });

    res.json({ documents: docs });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST create new document ──────────────────────────────
router.post("/", async (req, res) => {
  try {
    const { title, content, icon } = req.body;

    const doc = await Document.create({
      title:   title || "Untitled Document",
      content: content || "",
      icon:    icon || "📄",
      owner:   req.user._id,
    });

    await doc.populate("owner", "name email color");
    res.status(201).json({ document: doc });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET single document ───────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id)
      .populate("owner", "name email color")
      .populate("collaborators.user", "name email color")
      .populate("lastEditedBy", "name");

    if (!doc) {
      return res.status(404).json({ message: "Document not found" });
    }

    // Check access
    const isOwner = doc.owner._id.toString() === req.user._id.toString();
    const isCollaborator = doc.collaborators.some(
      (c) => c.user._id.toString() === req.user._id.toString()
    );

    if (!isOwner && !isCollaborator && !doc.isPublic) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.json({ document: doc });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── PUT update document (title, icon, isPublic) ───────────
router.put("/:id", async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Document not found" });

    // Only owner or editor collaborator can update
    const isOwner = doc.owner.toString() === req.user._id.toString();
    const isEditor = doc.collaborators.some(
      (c) => c.user.toString() === req.user._id.toString() && c.role === "editor"
    );

    if (!isOwner && !isEditor) {
      return res.status(403).json({ message: "Not authorized to edit this document" });
    }

    const { title, content, icon, isPublic } = req.body;

    if (title   !== undefined) doc.title    = title;
    if (content !== undefined) doc.content  = content;
    if (icon    !== undefined) doc.icon     = icon;
    if (isPublic !== undefined && isOwner)  doc.isPublic = isPublic;

    doc.lastEditedBy = req.user._id;
    doc.version += 1;

    await doc.save();
    res.json({ document: doc });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── DELETE document ───────────────────────────────────────
router.delete("/:id", async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Document not found" });

    // Only owner can delete
    if (doc.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the owner can delete this document" });
    }

    await Document.findByIdAndDelete(req.params.id);
    res.json({ message: "Document deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST add collaborator by email ────────────────────────
router.post("/:id/collaborators", async (req, res) => {
  try {
    const { email, role } = req.body;
    const doc = await Document.findById(req.params.id);

    if (!doc) return res.status(404).json({ message: "Document not found" });
    if (doc.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only owner can add collaborators" });
    }

    const invitedUser = await User.findOne({ email });
    if (!invitedUser) {
      return res.status(404).json({ message: "No user found with that email" });
    }
    if (invitedUser._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "You are already the owner" });
    }

    // Check if already a collaborator
    const already = doc.collaborators.find(
      (c) => c.user.toString() === invitedUser._id.toString()
    );
    if (already) {
      return res.status(400).json({ message: "User is already a collaborator" });
    }

    doc.collaborators.push({ user: invitedUser._id, role: role || "editor" });
    await doc.save();
    await doc.populate("collaborators.user", "name email color");

    res.json({ document: doc });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── DELETE remove collaborator ────────────────────────────
router.delete("/:id/collaborators/:userId", async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Document not found" });

    if (doc.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only owner can remove collaborators" });
    }

    doc.collaborators = doc.collaborators.filter(
      (c) => c.user.toString() !== req.params.userId
    );
    await doc.save();

    res.json({ message: "Collaborator removed" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
