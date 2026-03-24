// ============================================================
//  server/models/Document.js
// ============================================================

const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const documentSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: uuidv4,
    },
    title: {
      type: String,
      default: "Untitled Document",
      trim: true,
      maxlength: 200,
    },
    content: {
      // Stores the full document content as a string (rich text / plain)
      type: String,
      default: "",
    },
    // Document owner
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Collaborators with roles
    collaborators: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        role: { type: String, enum: ["viewer", "editor"], default: "editor" },
        addedAt: { type: Date, default: Date.now },
      },
    ],
    // Is document public (anyone with link can view)
    isPublic: {
      type: Boolean,
      default: false,
    },
    // Last edited metadata
    lastEditedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    // Version for conflict detection
    version: {
      type: Number,
      default: 0,
    },
    // Emoji icon for the document
    icon: {
      type: String,
      default: "📄",
    },
  },
  {
    timestamps: true,
    _id: false, // We define our own string _id
  }
);

// Index for fast querying
documentSchema.index({ owner: 1, updatedAt: -1 });
documentSchema.index({ "collaborators.user": 1 });

module.exports = mongoose.model("Document", documentSchema);
