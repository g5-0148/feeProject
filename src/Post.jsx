import React, { useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "./Avatar";
import { useApp } from "./context/AppContext";
import { useZustandStore } from "./store/useZustandStore";

const cleanUrl = (url) => {
  if (!url) return "";
  const match = url.match(/\((https?:\/\/[^\s)]+)\)/);
  return match ? match[1] : url.replace(/[\[\]]/g, "").trim();
};

export default function Post({ post, author }) {
  const { currentUser } = useApp();
  const { toggleLike, toggleSave, addComment, updatePost, deletePost } = useZustandStore();

  const [text, setText] = useState("");
  const [showAlert, setShowAlert] = useState(false);

  // Inline Edit states
  const [isEditing, setIsEditing] = useState(false);
  const [editCaption, setEditCaption] = useState(post.caption || "");
  const [editSkillsStr, setEditSkillsStr] = useState((post.skills || []).join(", "));
  const [savingEdit, setSavingEdit] = useState(false);

  const liked = (post.likedBy || []).includes(currentUser?.userId);
  const saved = (post.savedBy || []).includes(currentUser?.userId);
  const imageUrl = cleanUrl(post.image);
  const isMyPost = currentUser?.userId === post.userId;
  const isAdmin = currentUser?.role === "admin";
  const canDelete = isMyPost || isAdmin;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    addComment(post.postId, currentUser.userId, currentUser.name, text);
    setText("");
  };

  const authorName = author?.name || "Developer";
  const authorUsername = author?.username || "user";

  const handleCopyrightClick = () => {
    setShowAlert(true);
    setTimeout(() => setShowAlert(false), 3000);
  };

  const startEditing = () => {
    setEditCaption(post.caption || "");
    setEditSkillsStr((post.skills || []).join(", "));
    setIsEditing(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editCaption.trim() || savingEdit) return;
    setSavingEdit(true);

    const updatedSkills = editSkillsStr
      .split(",")
      .map((s) => s.trim().replace(/^#/, ""))
      .filter(Boolean);

    await updatePost(post.postId, {
      caption: editCaption.trim(),
      skills: updatedSkills,
    });

    setSavingEdit(false);
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this post?")) {
      deletePost(post.postId);
    }
  };

  return (
    <>
      <article className="card" style={{ marginBottom: "24px", overflow: "hidden", position: "relative" }}>
        {showAlert && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              backgroundColor: "var(--like)",
              color: "#ffffff",
              padding: "12px 18px",
              fontSize: "13px",
              fontWeight: 600,
              textAlign: "center",
              zIndex: 50,
              boxShadow: "0 4px 12px rgba(185, 56, 72, 0.3)",
            }}
          >
            🔒 Copyright Notice: This post cannot be copied without permission and proper credit to @{authorUsername}!
          </div>
        )}

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", gap: 10 }}>
          <Link to={`/profile/${post.userId}`} style={{ display: "flex", alignItems: "center", gap: 12, textDecoration: "none" }}>
            <Avatar name={authorName} size="md" />
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: "inherit" }}>{authorName}</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>@{authorUsername}</div>
            </div>
          </Link>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
            {isMyPost && !isEditing && (
              <button
                onClick={startEditing}
                title="Edit Post"
                style={{
                  fontSize: "12px",
                  background: "var(--primary-light)",
                  color: "var(--primary)",
                  padding: "6px 12px",
                  borderRadius: "999px",
                  border: "1px solid var(--border)",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                ✎ Edit
              </button>
            )}

            {canDelete && (
              <button
                onClick={handleDelete}
                title={isAdmin && !isMyPost ? "Admin: Delete Post" : "Delete Post"}
                style={{
                  fontSize: "12px",
                  background: "rgba(185, 56, 72, 0.12)",
                  color: "var(--like)",
                  padding: "6px 12px",
                  borderRadius: "999px",
                  border: "1px solid rgba(185, 56, 72, 0.25)",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                🗑 Delete
              </button>
            )}

            <button
              onClick={handleCopyrightClick}
              title="Copyright & Permissions"
              className="copyright-badge"
              style={{
                fontSize: "11px",
                background: "var(--surface)",
                color: "var(--muted)",
                padding: "6px 12px",
                borderRadius: "999px",
                border: "1px solid var(--border)",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              © Copyright
            </button>
          </div>
        </div>

        {imageUrl && (
          <div style={{ padding: "0 20px" }}>
            <img
              src={imageUrl}
              alt="Skill update"
              style={{ width: "100%", borderRadius: "14px", border: "1px solid var(--border)" }}
            />
          </div>
        )}

        <div className="post-actions">
          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            <button
              className={`action-btn ${liked ? "liked" : ""}`}
              onClick={() => toggleLike(post.postId, currentUser?.userId)}
              title="Like"
            >
              {liked ? "♥" : "♡"}
            </button>

            <button
              className="action-btn"
              onClick={() => document.getElementById(`comment-input-${post.postId}`)?.focus()}
              title="Write Comment"
              style={{ fontSize: "18px" }}
            >
              ✎
            </button>
          </div>

          <button
            className={`action-btn ${saved ? "saved" : ""}`}
            onClick={() => toggleSave(post.postId, currentUser?.userId)}
            title="Save"
          >
            {saved ? "★" : "☆"}
          </button>
        </div>

        <div style={{ padding: "0 20px 20px" }}>
          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8, color: "var(--primary)" }}>
            {post.likes || 0} {post.likes === 1 ? "like" : "likes"}
          </div>

          {isEditing ? (
            <form onSubmit={handleSaveEdit} style={{ marginBottom: 14 }}>
              <textarea
                rows={3}
                value={editCaption}
                onChange={(e) => setEditCaption(e.target.value)}
                placeholder="Edit your caption..."
                style={{ width: "100%", marginBottom: 10 }}
              />
              <input
                value={editSkillsStr}
                onChange={(e) => setEditSkillsStr(e.target.value)}
                placeholder="Skills / Tags (comma separated)"
                style={{ width: "100%", marginBottom: 10 }}
              />
              <div style={{ display: "flex", gap: 8 }}>
                <button type="submit" className="btn" disabled={savingEdit} style={{ padding: "7px 16px", fontSize: 12 }}>
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  style={{
                    padding: "7px 16px",
                    fontSize: 12,
                    borderRadius: "999px",
                    border: "1px solid var(--border)",
                    color: "var(--muted)",
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <p style={{ fontSize: 14, lineHeight: 1.6 }}>
                <strong style={{ marginRight: 6 }}>@{authorUsername}</strong> {post.caption}
              </p>

              {post.skills?.length > 0 && (
                <div style={{ margin: "12px 0 8px", display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {post.skills.map((s) => (
                    <span key={s} className="badge">#{s}</span>
                  ))}
                </div>
              )}
            </>
          )}

          <div
            style={{
              fontSize: "11px",
              color: "var(--muted)",
              marginTop: "12px",
              fontStyle: "italic",
              borderTop: "1px dashed var(--border)",
              paddingTop: "8px",
            }}
          >
            🔒 Protected by author copyright. Cannot be copied without permission and proper credit to @{authorUsername}.
          </div>

          {post.comments?.length > 0 && (
            <div style={{ borderTop: "1px solid var(--border)", marginTop: 12, paddingTop: 10 }}>
              {post.comments.map((c) => (
                <div
                  key={c.commentId}
                  style={{
                    fontSize: 13,
                    margin: "6px 0",
                    background: "var(--primary-light)",
                    padding: "8px 12px",
                    borderRadius: "10px",
                  }}
                >
                  <strong>{c.userName}:</strong> {c.commentText}
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="comment-form" style={{ marginTop: 12 }}>
            <input
              id={`comment-input-${post.postId}`}
              placeholder="Add a comment..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <button type="submit" className="btn" disabled={!text.trim()}>
              Post
            </button>
          </form>
        </div>
      </article>
    </>
  );
}