# ✨ SkillSphere — Student Tech & Skill Community

## 📖 Overview

**SkillSphere** is a full-stack social learning and developer showcase platform built for students to share coding milestones, technical projects, and skill badges. Styled with a custom **Atelier Luxury** design system (supporting both Warm Parchment Light Mode and Obsidian Dark Mode), SkillSphere pairs a responsive React + Vite frontend with a relational PostgreSQL backend powered by Supabase.

🌐 **Live Application:** [CLICK HERE](https://fee-project-livid.vercel.app)

---

## 🚀 Key Features

* **🔐 Authentication & Protected Routing:** Full Login and Signup flows integrated with Supabase Auth and `ProtectedRoute` guards to secure private views.
* **📰 Developer Feed & Skill Tagging:** Create posts with project screenshots, captions, and custom `#skill` tags stored relationally (`posts`, `skills`, `post_skills`).
* **🔍 Explore & Interactive Filtering:** Browse community posts and filter dynamically by technical skills (`#Java`, `#React`, etc.).
* **💬 Real-Time Social Interactions:** Like posts, bookmark/save updates for later (`saved_posts`), and engage in threaded comments.
* **✏️ Inline Post Editing & Copyright Protection:** Authors can edit their captions and skill tags inline, with built-in author copyright attribution notices on every post.
* **🛡️ Role-Based Access Control (RBAC):** Supports `user` and `admin` roles—regular users manage their own posts, while admins have platform-wide moderation privileges to remove inappropriate posts.
* **⚡ JS Concepts Hub:** Dedicated interactive learning hub (`JsConceptsHub`) for quick JavaScript concept revision right inside the app.
* **📱 Responsive Atelier UI & Theme Toggle:** Floating editorial navbar, mobile slide-out menu, light/dark mode switcher, and responsive layouts tailored for desktop and mobile viewports.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend Framework** | React, React Router DOM, Vite |
| **State Management** | Zustand (`useZustandStore`) + React Context (`AppContext`) |
| **Styling** | Custom CSS Architecture (`Cormorant Garamond` & `Plus Jakarta Sans`, CSS Variables, Responsive Media Queries) |
| **Backend & Database** | Supabase (PostgreSQL, Relational Tables, Row-Level Security) |
| **Deployment & Hosting** | Vercel (with `vercel.json` SPA routing rewrites) |
