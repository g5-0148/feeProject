import React, { useState, useEffect, useMemo } from "react";
import Post from "./Post";
import { useApp } from "./context/AppContext";
import { useZustandStore } from "./store/useZustandStore";

const SKILLS = ["All", "React", "Java", "DBMS", "Python", "UI/UX", "CSS", "JavaScript"];

export default function Explore() {
  const { posts, loading, fetchPosts } = useZustandStore();
  const { users } = useApp();

  const [activeSkill, setActiveSkill] = useState("All");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [sortBy, setSortBy] = useState("latest");

  const getUser = (id) => users.find((u) => u.userId === id);

  useEffect(() => {
    if (posts.length === 0) fetchPosts();
  }, [posts.length, fetchPosts]);

  // 300ms debounce for search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim().toLowerCase());
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput]);

  // Memoized search, filter, and sort pipeline
  const filteredPosts = useMemo(() => {
    const result = (posts || []).filter((p) => {
      const matchesSkill =
        activeSkill === "All" ||
        (p.skills || []).some(
          (s) => s.toLowerCase() === activeSkill.toLowerCase()
        );

      if (!matchesSkill) return false;
      if (!debouncedQuery) return true;

      const author = users.find((u) => u.userId === p.userId);
      const captionMatch = (p.caption || "").toLowerCase().includes(debouncedQuery);
      const skillMatch = (p.skills || []).some((s) =>
        s.toLowerCase().includes(debouncedQuery)
      );
      const authorMatch =
        (author?.name || "").toLowerCase().includes(debouncedQuery) ||
        (author?.username || "").toLowerCase().includes(debouncedQuery);

      return captionMatch || skillMatch || authorMatch;
    });

    if (sortBy === "popular") {
      return [...result].sort(
        (a, b) => Number(b.likes || 0) - Number(a.likes || 0)
      );
    }

    return result;
  }, [posts, users, activeSkill, debouncedQuery, sortBy]);

  return (
    <div>
      {/* Search + Sort Bar */}
      <div
        className="card"
        style={{
          padding: "14px 18px",
          marginBottom: "16px",
          display: "flex",
          gap: "12px",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search posts, #skills, or developers..."
          style={{
            flex: 1,
            minWidth: "200px",
          }}
        />

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          style={{
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <option value="latest">Sort: Latest</option>
          <option value="popular">Sort: Most Liked</option>
        </select>
      </div>

      {/* Skill Filter Chips */}
      <div className="filters">
        {SKILLS.map((s) => (
          <button
            key={s}
            className={`chip ${activeSkill === s ? "active" : ""}`}
            onClick={() => setActiveSkill(s)}
          >
            {s === "All" ? "All Skills" : `#${s}`}
          </button>
        ))}
      </div>

      {/* Results */}
      {loading && posts.length === 0 ? (
        <div className="card" style={{ padding: "40px", textAlign: "center", color: "var(--muted)" }}>
          Loading posts...
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="card" style={{ padding: "40px", textAlign: "center", color: "var(--muted)" }}>
          No posts found{activeSkill !== "All" ? ` for #${activeSkill}` : ""}
          {debouncedQuery ? ` matching "${debouncedQuery}"` : ""}.
        </div>
      ) : (
        filteredPosts.map((post) => (
          <Post key={post.postId} post={post} author={getUser(post.userId)} />
        ))
      )}
    </div>
  );
}