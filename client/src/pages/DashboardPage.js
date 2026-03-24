// ============================================================
//  client/src/pages/DashboardPage.js
// ============================================================

import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getDocuments, createDocument, deleteDocument } from "../utils/api";
import toast from "react-hot-toast";
import { formatDistanceToNow } from "date-fns";
import styles from "./DashboardPage.module.css";

const ICONS = ["📄","📝","📊","📋","🗒️","📑","📃","🗂️","💡","🚀","⭐","🎯"];

export default function DashboardPage() {
  const { user, logout }      = useAuth();
  const navigate              = useNavigate();
  const [docs, setDocs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState("");
  const [creating, setCreating] = useState(false);
  const [sortBy, setSortBy] = useState("updated-desc");

  const loadDocs = useCallback(async () => {
    try {
      const res = await getDocuments();
      setDocs(res.data.documents);
    } catch {
      toast.error("Failed to load documents");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadDocs(); }, [loadDocs]);

  const handleCreate = async () => {
    setCreating(true);
    try {
      const icon = ICONS[Math.floor(Math.random() * ICONS.length)];
      const res  = await createDocument({ title: "Untitled Document", icon });
      navigate(`/doc/${res.data.document._id}`);
    } catch {
      toast.error("Failed to create document");
      setCreating(false);
    }
  };

  const handleDelete = async (e, docId) => {
    e.stopPropagation();
    if (!window.confirm("Delete this document? This cannot be undone.")) return;
    try {
      await deleteDocument(docId);
      setDocs((prev) => prev.filter((d) => d._id !== docId));
      toast.success("Document deleted");
    } catch {
      toast.error("Failed to delete document");
    }
  };

  const filtered = docs
    .filter((d) => d.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === "title-asc") {
        return (a.title || "").localeCompare(b.title || "");
      }
      if (sortBy === "title-desc") {
        return (b.title || "").localeCompare(a.title || "");
      }
      if (sortBy === "updated-asc") {
        return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
      }
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

  const myDocs   = filtered.filter((d) => d.owner._id === user._id || d.owner === user._id);
  const sharedDocs = filtered.filter((d) => d.owner._id !== user._id && d.owner !== user._id);
  const recentlyEdited = docs.filter((d) => {
    if (!d.updatedAt) return false;
    const oneDayMs = 24 * 60 * 60 * 1000;
    return Date.now() - new Date(d.updatedAt).getTime() <= oneDayMs;
  }).length;

  return (
    <div className={styles.page}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarLogo}>
          <span className={styles.logoMark}>◈</span>
          <span className={styles.logoName}>CollabDoc</span>
        </div>

        <button className={styles.newDocBtn} onClick={handleCreate} disabled={creating}>
          {creating ? <span className="spinner"></span> : <>
            <span className={styles.plusIcon}>+</span>
            New Document
          </>}
        </button>

        <nav className={styles.sidebarNav}>
          <div className={styles.navItem + " " + styles.navActive}>
            <span>📁</span> All Documents
          </div>
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.userInfo}>
            <div className={styles.avatar} style={{ background: user?.color }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className={styles.userMeta}>
              <p className={styles.userName}>{user?.name}</p>
              <p className={styles.userEmail}>{user?.email}</p>
            </div>
          </div>
          <button className={styles.logoutBtn} onClick={logout} title="Sign out">
            ⎋
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className={styles.main}>
        <div className={styles.topBar}>
          <div className={styles.searchWrap}>
            <span className={styles.searchIcon}>⌕</span>
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Search documents..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className={styles.sortSelect}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort documents"
          >
            <option value="updated-desc">Recently updated</option>
            <option value="updated-asc">Oldest updated</option>
            <option value="title-asc">Title A-Z</option>
            <option value="title-desc">Title Z-A</option>
          </select>
          <button className={styles.newDocBtnTop} onClick={handleCreate} disabled={creating}>
            {creating ? "Creating..." : "+ New Document"}
          </button>
        </div>

        <section className={styles.statsGrid}>
          <article className={styles.statCard}>
            <p className={styles.statLabel}>Total Documents</p>
            <p className={styles.statValue}>{docs.length}</p>
          </article>
          <article className={styles.statCard}>
            <p className={styles.statLabel}>Owned by You</p>
            <p className={styles.statValue}>{docs.filter((d) => d.owner?._id === user._id || d.owner === user._id).length}</p>
          </article>
          <article className={styles.statCard}>
            <p className={styles.statLabel}>Shared with You</p>
            <p className={styles.statValue}>{docs.filter((d) => d.owner?._id !== user._id && d.owner !== user._id).length}</p>
          </article>
          <article className={styles.statCard}>
            <p className={styles.statLabel}>Edited in 24h</p>
            <p className={styles.statValue}>{recentlyEdited}</p>
          </article>
        </section>

        {loading ? (
          <div className={styles.loadingState}>
            <div className="spinner"></div>
            <p>Loading documents...</p>
          </div>
        ) : docs.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>📝</div>
            <h2>No documents yet</h2>
            <p>Create your first document to get started</p>
            <button className={styles.emptyBtn} onClick={handleCreate}>
              Create Document
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>🔎</div>
            <h2>No match found</h2>
            <p>Try a different search term</p>
          </div>
        ) : (
          <div className={styles.content}>
            {/* My Documents */}
            {myDocs.length > 0 && (
              <section className={styles.section}>
                <h2 className={styles.sectionTitle}>My Documents</h2>
                <div className={styles.docsGrid}>
                  {myDocs.map((doc) => (
                    <DocCard
                      key={doc._id}
                      doc={doc}
                      currentUserId={user._id}
                      onClick={() => navigate(`/doc/${doc._id}`)}
                      onDelete={(e) => handleDelete(e, doc._id)}
                      isOwner={true}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Shared with me */}
            {sharedDocs.length > 0 && (
              <section className={styles.section}>
                <h2 className={styles.sectionTitle}>Shared with me</h2>
                <div className={styles.docsGrid}>
                  {sharedDocs.map((doc) => (
                    <DocCard
                      key={doc._id}
                      doc={doc}
                      currentUserId={user._id}
                      onClick={() => navigate(`/doc/${doc._id}`)}
                      onDelete={null}
                      isOwner={false}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function DocCard({ doc, onClick, onDelete, isOwner }) {
  return (
    <div className={styles.docCard} onClick={onClick}>
      <div className={styles.docCardTop}>
        <span className={styles.docIcon}>{doc.icon || "📄"}</span>
        {isOwner && onDelete && (
          <button
            className={styles.deleteBtn}
            onClick={onDelete}
            title="Delete"
          >
            ✕
          </button>
        )}
      </div>
      <h3 className={styles.docTitle}>{doc.title || "Untitled Document"}</h3>
      <div className={styles.docMeta}>
        <span className={styles.docTime}>
          {formatDistanceToNow(new Date(doc.updatedAt), { addSuffix: true })}
        </span>
        {doc.collaborators?.length > 0 && (
          <div className={styles.collabAvatars}>
            {doc.collaborators.slice(0, 3).map((c) => (
              <div
                key={c.user?._id || c._id}
                className={styles.miniAvatar}
                style={{ background: c.user?.color || "#4f8cff" }}
                title={c.user?.name}
              >
                {c.user?.name?.[0]?.toUpperCase()}
              </div>
            ))}
          </div>
        )}
      </div>
      {!isOwner && (
        <div className={styles.sharedBadge}>
          Shared by {doc.owner?.name}
        </div>
      )}
    </div>
  );
}
