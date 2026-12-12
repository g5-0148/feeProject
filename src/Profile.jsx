import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import Avatar from "./Avatar";
import Post from "./Post";
import { useApp } from "./context/AppContext";
import { useZustandStore } from "./store/useZustandStore";

export default function Profile() {
  const { userId } = useParams();
  const { users, currentUser, handleFollow } = useApp();
  const { posts, fetchPosts } = useZustandStore();

  useEffect(() => {
    if (posts.length === 0) fetchPosts();
  }, [posts.length, fetchPosts]);

  const decodedParam = decodeURIComponent(userId || "").toLowerCase();

  const profileUser =
    users.find((u) => u.userId === userId) ||
    users.find((u) => (u.username || "").toLowerCase() === decodedParam) ||
    users.find((u) => (u.name || "").toLowerCase() === decodedParam) ||
    (!userId ? currentUser : null);

  if (!profileUser) {
    return (
      <div className="card" style={{ padding: "40px 28px", textAlign: "center" }}>
        <h2 style={{ fontSize: "24px", marginBottom: "8px" }}>User Not Found</h2>
        <p style={{ color: "var(--muted)", fontSize: "14px" }}>
          No developer profile matches "{decodeURIComponent(userId || "")}".
        </p>
      </div>
    );
  }

  const isMe = currentUser?.userId === profileUser.userId;
  const userPosts = posts.filter((p) => p.userId === profileUser.userId);

  return (
    <div>
      <div className="card" style={{ display: "flex", gap: "20px", alignItems: "center", marginBottom: "20px" }}>
        <Avatar name={profileUser.name} size="lg" />
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
            <div>
              <h2 style={{ fontSize: "24px", marginBottom: "2px" }}>{profileUser.name}</h2>
              <div style={{ color: "var(--muted)", fontSize: "13px" }}>@{profileUser.username}</div>
            </div>
            {!isMe && (
              <button
                className="btn"
                style={
                  profileUser.isFollowing
                    ? {
                        background: "transparent",
                        color: "var(--text)",
                        border: "1px solid var(--border)",
                        boxShadow: "none",
                      }
                    : undefined
                }
                onClick={() => handleFollow(profileUser.userId)}
              >
                {profileUser.isFollowing ? "Following" : "Follow"}
              </button>
            )}
          </div>

          <p style={{ margin: "10px 0", fontSize: "14px" }}>{profileUser.bio}</p>
          <div style={{ fontSize: "12.5px", color: "var(--muted)" }}>{profileUser.college}</div>

          <div style={{ display: "flex", gap: "18px", margin: "12px 0", fontSize: "13px" }}>
            <span><strong>{userPosts.length}</strong> posts</span>
            <span><strong>{profileUser.followers || 0}</strong> followers</span>
            <span><strong>{profileUser.following || 0}</strong> following</span>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {profileUser.skills?.map((s) => (
              <span key={s} className="badge">#{s}</span>
            ))}
          </div>
        </div>
      </div>

      <h3 style={{ fontSize: "20px", marginBottom: "14px" }}>Posts by {profileUser.name}</h3>
      {userPosts.length === 0 ? (
        <div className="card" style={{ textAlign: "center", color: "var(--muted)" }}>No posts yet.</div>
      ) : (
        userPosts.map((post) => (
          <Post key={post.postId} post={post} author={profileUser} />
        ))
      )}
    </div>
  );
}