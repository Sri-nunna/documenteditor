// ============================================================
//  client/src/pages/EditorPage.js
//  Real-time collaborative text editor
// ============================================================

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import { useAuth } from "../context/AuthContext";
import { getDocument, updateDocument, addCollaborator, removeCollaborator } from "../utils/api";
import toast from "react-hot-toast";
import styles from "./EditorPage.module.css";

const SERVER = process.env.REACT_APP_SERVER_URL || "http://localhost:5000";

export default function EditorPage() {
  const { id }       = useParams();
  const { user, token } = useAuth();
  const navigate     = useNavigate();

  const [doc,         setDoc]         = useState(null);
  const [title,       setTitle]       = useState("");
  const [content,     setContent]     = useState("");
  const [activeUsers, setActiveUsers] = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [saved,       setSaved]       = useState(true);
  const [showShare,   setShowShare]   = useState(false);
  const [typingUsers, setTypingUsers] = useState([]);
  const [lastSavedAt, setLastSavedAt] = useState(null);

  const socketRef    = useRef(null);
  const editorRef    = useRef(null);
  const titleRef     = useRef(null);
  const saveTimer    = useRef(null);
  const typingTimer  = useRef(null);
  const isRemoteChange = useRef(false);

  // ── Connect socket ───────────────────────────────────────
  useEffect(() => {
    if (!token) return;

    socketRef.current = io(SERVER, {
      auth: { token },
      transports: ["websocket"],
    });

    const socket = socketRef.current;

    socket.on("connect", () => {
      socket.emit("join-document", id);
    });

    // Load initial document content from server
    socket.on("load-document", ({ content: c, title: t }) => {
      setContent(c || "");
      setTitle(t || "Untitled Document");
      if (editorRef.current) editorRef.current.value = c || "";
      setSaved(true);
      setLoading(false);
    });

    // Receive live changes from other users
    socket.on("receive-changes", ({ content: c }) => {
      isRemoteChange.current = true;
      setContent(c);
      if (editorRef.current) {
        const pos = editorRef.current.selectionStart;
        editorRef.current.value = c;
        editorRef.current.setSelectionRange(pos, pos);
      }
    });

    // Title updated by someone else
    socket.on("title-updated", ({ title: t }) => {
      setTitle(t);
      if (titleRef.current) titleRef.current.value = t;
    });

    // Active users list
    socket.on("active-users", (users) => {
      setActiveUsers(users.filter((u) => u.userId !== user._id.toString()));
    });

    // Typing indicators
    socket.on("user-typing", ({ name, color, isTyping }) => {
      setTypingUsers((prev) => {
        if (isTyping) {
          if (!prev.find((u) => u.name === name)) return [...prev, { name, color }];
          return prev;
        }
        return prev.filter((u) => u.name !== name);
      });
    });

    socket.on("error", ({ message }) => {
      toast.error(message);
      navigate("/dashboard");
    });

    // Load doc metadata via REST
    getDocument(id)
      .then((res) => {
        setDoc(res.data.document);
        if (res.data.document?.updatedAt) {
          setLastSavedAt(new Date(res.data.document.updatedAt));
        }
      })
      .catch(() => {});

    return () => {
      socket.disconnect();
      if (saveTimer.current)   clearTimeout(saveTimer.current);
      if (typingTimer.current) clearTimeout(typingTimer.current);
    };
  }, [id, token, user._id, navigate]);

  // ── Handle text changes ──────────────────────────────────
  const handleContentChange = useCallback((e) => {
    const newContent = e.target.value;
    setContent(newContent);
    setSaved(false);

    // Emit to other users
    socketRef.current?.emit("send-changes", {
      documentId: id,
      content: newContent,
    });

    // Emit typing indicator
    socketRef.current?.emit("typing", { documentId: id, isTyping: true });
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      socketRef.current?.emit("typing", { documentId: id, isTyping: false });
    }, 1500);

    // Debounce REST save
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      try {
        await updateDocument(id, { content: newContent });
        setSaved(true);
        setLastSavedAt(new Date());
      } catch {
        toast.error("Failed to save");
      }
    }, 2000);
  }, [id]);

  // ── Handle title changes ─────────────────────────────────
  const handleTitleChange = useCallback((e) => {
    const newTitle = e.target.value;
    setTitle(newTitle);
    setSaved(false);

    socketRef.current?.emit("title-change", {
      documentId: id,
      title: newTitle,
    });

    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      try {
        await updateDocument(id, { title: newTitle });
        setSaved(true);
        setLastSavedAt(new Date());
      } catch {}
    }, 1000);
  }, [id]);

  const handleManualSave = useCallback(async () => {
    try {
      await updateDocument(id, { title, content });
      setSaved(true);
      setLastSavedAt(new Date());
      toast.success("Saved");
    } catch {
      toast.error("Failed to save");
    }
  }, [id, title, content]);

  const handleCopyLink = useCallback(async () => {
    const link = `${window.location.origin}/doc/${id}`;
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Document link copied");
    } catch {
      toast.error("Could not copy link");
    }
  }, [id]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleManualSave();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleManualSave]);

  useEffect(() => {
    const onBeforeUnload = (e) => {
      if (!saved) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [saved]);

  // ── Word / char count ────────────────────────────────────
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const charCount = content.length;
  const readingTimeMin = Math.max(1, Math.ceil(wordCount / 200));

  if (loading) {
    return (
      <div className={styles.loadingWrap}>
        <div className="spinner"></div>
        <p>Loading document...</p>
      </div>
    );
  }

  const isOwner = doc?.owner?._id === user._id || doc?.owner === user._id;

  return (
    <div className={styles.page}>
      {/* ── Toolbar ── */}
      <header className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <button
            className={styles.backBtn}
            onClick={() => navigate("/dashboard")}
            title="Back to dashboard"
          >
            ←
          </button>
          <span className={styles.docIconSmall}>{doc?.icon || "📄"}</span>
          <input
            ref={titleRef}
            className={styles.titleInput}
            defaultValue={title}
            onChange={handleTitleChange}
            placeholder="Untitled Document"
            spellCheck={false}
          />
        </div>

        <div className={styles.toolbarCenter}>
          <span className={`${styles.savedStatus} ${saved ? styles.savedOk : styles.savedPending}`}>
            {saved ? "✓ Saved" : "● Saving..."}
          </span>
        </div>

        <div className={styles.toolbarRight}>
          <button className={styles.actionBtn} onClick={handleManualSave} title="Save (Ctrl+S)">
            Save
          </button>
          <button className={styles.actionBtn} onClick={handleCopyLink}>
            Copy Link
          </button>

          {/* Active users */}
          <div className={styles.activeUsers}>
            {activeUsers.slice(0, 4).map((u) => (
              <div
                key={u.socketId}
                className={styles.userDot}
                style={{ background: u.color }}
                title={u.name}
              >
                {u.name[0].toUpperCase()}
              </div>
            ))}
            {activeUsers.length > 0 && (
              <span className={styles.viewingLabel}>
                {activeUsers.length} viewing
              </span>
            )}
          </div>

          {isOwner && (
            <button
              className={styles.shareBtn}
              onClick={() => setShowShare(true)}
            >
              Share
            </button>
          )}
        </div>
      </header>

      {/* ── Typing indicator ── */}
      {typingUsers.length > 0 && (
        <div className={styles.typingBar}>
          {typingUsers.map((u) => (
            <span key={u.name} style={{ color: u.color }}>
              {u.name}
            </span>
          ))}
          <span className={styles.typingText}>
            {typingUsers.length === 1 ? " is typing..." : " are typing..."}
          </span>
        </div>
      )}

      {/* ── Editor ── */}
      <div className={styles.editorWrap}>
        <div className={styles.page_sheet}>
          <textarea
            ref={editorRef}
            className={styles.editor}
            defaultValue={content}
            onChange={handleContentChange}
            placeholder={`Start writing your document...\n\nThis document is synced in real-time with all collaborators.`}
            spellCheck={true}
            autoFocus
          />
        </div>
      </div>

      {/* ── Status bar ── */}
      <footer className={styles.statusBar}>
        <span>{wordCount} words</span>
        <span>{charCount} characters</span>
        <span>{readingTimeMin} min read</span>
        <span>{lastSavedAt ? `Saved ${lastSavedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : "Not saved yet"}</span>
        {doc?.lastEditedBy && (
          <span>Last edited by {doc.lastEditedBy?.name || "someone"}</span>
        )}
      </footer>

      {/* ── Share modal ── */}
      {showShare && (
        <ShareModal
          doc={doc}
          onClose={() => setShowShare(false)}
          onUpdate={(updated) => setDoc(updated)}
        />
      )}
    </div>
  );
}

// ── Share Modal ──────────────────────────────────────────────
function ShareModal({ doc, onClose, onUpdate }) {
  const [email,    setEmail]    = useState("");
  const [role,     setRole]     = useState("editor");
  const [loading,  setLoading]  = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await addCollaborator(doc._id, { email, role });
      onUpdate(res.data.document);
      setEmail("");
      toast.success("Collaborator added!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add collaborator");
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (userId) => {
    try {
      await removeCollaborator(doc._id, userId);
      onUpdate({
        ...doc,
        collaborators: doc.collaborators.filter(
          (c) => c.user._id !== userId
        ),
      });
      toast.success("Collaborator removed");
    } catch {
      toast.error("Failed to remove collaborator");
    }
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h3>Share Document</h3>
          <button className={styles.modalClose} onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleAdd} className={styles.shareForm}>
          <input
            type="email"
            className={styles.shareInput}
            placeholder="Enter email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <select
            className={styles.shareSelect}
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="editor">Can edit</option>
            <option value="viewer">Can view</option>
          </select>
          <button
            type="submit"
            className={styles.shareAddBtn}
            disabled={loading}
          >
            {loading ? "..." : "Invite"}
          </button>
        </form>

        {doc.collaborators?.length > 0 && (
          <div className={styles.collabList}>
            <p className={styles.collabListTitle}>Collaborators</p>
            {doc.collaborators.map((c) => (
              <div key={c.user?._id} className={styles.collabRow}>
                <div
                  className={styles.collabAvatar}
                  style={{ background: c.user?.color || "#4f8cff" }}
                >
                  {c.user?.name?.[0]?.toUpperCase()}
                </div>
                <div className={styles.collabInfo}>
                  <p className={styles.collabName}>{c.user?.name}</p>
                  <p className={styles.collabEmail}>{c.user?.email}</p>
                </div>
                <span className={styles.collabRole}>{c.role}</span>
                <button
                  className={styles.removeCollab}
                  onClick={() => handleRemove(c.user._id)}
                  title="Remove"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
