import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useApp } from "./context/AppContext";

export default function Sidebar() {
  const { users, currentUser } = useApp();
  const location = useLocation();
  const path = location.pathname;

  const isTeamAdmin = currentUser?.role === "admin";
  const teamMembers = (users || []).filter((u) => u.role === "admin");

  return (
    <aside className="sidebar" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <div className="card" style={{ padding: "8px" }}>
        <Link to="/" className={`nav-item ${path === "/" ? "active" : ""}`}>
          <span>⌂</span><span>Home</span>
        </Link>
        <Link to="/explore" className={`nav-item ${path === "/explore" ? "active" : ""}`}>
          <span>⌕</span><span>Explore</span>
        </Link>
        <Link to="/js-hub" className={`nav-item ${path === "/js-hub" ? "active" : ""}`}>
          <span>⚡</span><span>JS Concepts Hub</span>
        </Link>
        <Link to="/create" className={`nav-item ${path === "/create" ? "active" : ""}`}>
          <span>＋</span><span>Create Post</span>
        </Link>
        <Link to="/saved" className={`nav-item ${path === "/saved" ? "active" : ""}`}>
          <span>★</span><span>Saved</span>
        </Link>
        {currentUser && (
          <Link to={`/profile/${currentUser.userId}`} className={`nav-item ${path.startsWith("/profile") ? "active" : ""}`}>
            <span>👤</span><span>Profile</span>
          </Link>
        )}
      </div>

      {isTeamAdmin && teamMembers.length > 0 && (
        <div className="card" style={{ padding: "14px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <span style={{ fontSize: "12px", fontWeight: 700, letterSpacing: "0.05em", color: "var(--muted)" }}>
              OUR TEAM
            </span>
            <span className="pill" style={{ fontSize: "11px", padding: "2px 8px" }}>
              {teamMembers.length}
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {teamMembers.map((member) => (
              <Link
                key={member.userId}
                to={`/profile/${member.userId}`}
                style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none", color: "inherit" }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    background: "var(--primary, #6366f1)",
                    color: "#fff",
                    display: "grid",
                    placeItems: "center",
                    fontWeight: 700,
                    fontSize: "13px",
                    flexShrink: 0,
                  }}
                >
                  {(member.name || member.username || "U")[0].toUpperCase()}
                </div>
                <div style={{ overflow: "hidden" }}>
                  <div style={{ fontSize: "13px", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {member.name}
                  </div>
                  <div style={{ fontSize: "11px", color: "var(--muted)" }}>
                    @{member.username}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}