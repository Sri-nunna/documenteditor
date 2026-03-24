// ============================================================
//  server/socket/socketHandler.js
//  Real-time collaboration via Socket.io
//  Handles: join/leave rooms, live editing, cursor positions,
//           active users, typing indicators
// ============================================================

const Document = require("../models/Document");
const jwt      = require("jsonwebtoken");
const User     = require("../models/User");

// In-memory store of active users per document
// { documentId: { socketId: { userId, name, color, cursor } } }
const activeRooms = {};

// Debounce save — don't hit DB on every keystroke
const saveTimers = {};

function initSocket(io) {

  // ── Auth middleware for sockets ──────────────────────────
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error("No token"));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user    = await User.findById(decoded.id).select("-password");
      if (!user) return next(new Error("User not found"));

      socket.user = user;
      next();
    } catch (err) {
      next(new Error("Authentication failed"));
    }
  });

  io.on("connection", (socket) => {
    console.log(`🔌 User connected: ${socket.user.name} (${socket.id})`);

    // ── Join document room ─────────────────────────────────
    socket.on("join-document", async (documentId) => {
      try {
        // Verify access
        const doc = await Document.findById(documentId);
        if (!doc) return socket.emit("error", { message: "Document not found" });

        const isOwner = doc.owner.toString() === socket.user._id.toString();
        const isCollab = doc.collaborators.some(
          (c) => c.user.toString() === socket.user._id.toString()
        );
        if (!isOwner && !isCollab && !doc.isPublic) {
          return socket.emit("error", { message: "Access denied" });
        }

        socket.join(documentId);
        socket.currentDoc = documentId;

        // Track active user in room
        if (!activeRooms[documentId]) activeRooms[documentId] = {};
        activeRooms[documentId][socket.id] = {
          userId:   socket.user._id.toString(),
          name:     socket.user.name,
          color:    socket.user.color,
          socketId: socket.id,
          cursor:   null,
        };

        // Send current document content to joining user
        socket.emit("load-document", {
          content: doc.content,
          title:   doc.title,
          version: doc.version,
        });

        // Notify everyone in room about active users
        const users = Object.values(activeRooms[documentId]);
        io.to(documentId).emit("active-users", users);

        console.log(`📄 ${socket.user.name} joined doc: ${documentId}`);
      } catch (err) {
        socket.emit("error", { message: err.message });
      }
    });

    // ── Receive text changes and broadcast ─────────────────
    socket.on("send-changes", ({ documentId, delta, content }) => {
      // Broadcast the change to everyone EXCEPT sender
      socket.to(documentId).emit("receive-changes", { delta, content });

      // Debounce save to MongoDB (save 2 seconds after last change)
      if (saveTimers[documentId]) clearTimeout(saveTimers[documentId]);
      saveTimers[documentId] = setTimeout(async () => {
        try {
          await Document.findByIdAndUpdate(documentId, {
            content,
            lastEditedBy: socket.user._id,
            $inc: { version: 1 },
          });
        } catch (err) {
          console.error("Save error:", err.message);
        }
      }, 2000);
    });

    // ── Title change ───────────────────────────────────────
    socket.on("title-change", async ({ documentId, title }) => {
      socket.to(documentId).emit("title-updated", { title });
      try {
        await Document.findByIdAndUpdate(documentId, { title });
      } catch (err) {
        console.error("Title save error:", err.message);
      }
    });

    // ── Cursor position broadcast ──────────────────────────
    socket.on("cursor-move", ({ documentId, position }) => {
      if (activeRooms[documentId]?.[socket.id]) {
        activeRooms[documentId][socket.id].cursor = position;
      }
      socket.to(documentId).emit("cursor-updated", {
        socketId: socket.id,
        userId:   socket.user._id.toString(),
        name:     socket.user.name,
        color:    socket.user.color,
        position,
      });
    });

    // ── Typing indicator ───────────────────────────────────
    socket.on("typing", ({ documentId, isTyping }) => {
      socket.to(documentId).emit("user-typing", {
        userId: socket.user._id.toString(),
        name:   socket.user.name,
        color:  socket.user.color,
        isTyping,
      });
    });

    // ── Disconnect ─────────────────────────────────────────
    socket.on("disconnect", () => {
      const docId = socket.currentDoc;
      if (docId && activeRooms[docId]) {
        delete activeRooms[docId][socket.id];

        // If room is empty, clean up
        if (Object.keys(activeRooms[docId]).length === 0) {
          delete activeRooms[docId];
        } else {
          // Notify remaining users
          const users = Object.values(activeRooms[docId]);
          io.to(docId).emit("active-users", users);
        }
      }
      console.log(`🔌 Disconnected: ${socket.user.name}`);
    });
  });
}

module.exports = { initSocket };
