# SkillSphere

A full-stack student developer community and skill-sharing web application built with React, Vite, Zustand, and Supabase. SkillSphere enables students to showcase coding projects, filter updates by technical skill tags, interact through likes, comments, and saved posts, and enforce role-based content moderation.

**Live Deployment:** [Direct Link](https://fee-project-livid.vercel.app)

---

## Key Features

* **Authentication & Role-Based Access Control (RBAC):**
  * Student login and registration backed by Supabase (`profiles` table).
  * Distinguishes between standard `user` accounts and `admin` moderators—authors can edit or delete their own posts, while admins can moderate and delete any post across the platform.
* **Developer Feed & Explore Hub:**
  * Chronological main feed and dedicated **Explore** discovery view with sorting (`Latest` and `Most Liked`), skill tag filtering (`#React`, `#Java`, `#DBMS`, `#Python`, `#UI/UX`, `#CSS`, `#JavaScript`), and debounced search.
* **Interactive Post Engagement:**
  * Real-time likes, threaded comments, post bookmarking (`Saved`), inline post editing, and author copyright protection notices.
* **JS Concepts Hub:**
  * Built-in interactive JavaScript learning reference integrated directly into the workspace navigation.
* **Responsive Editorial UI:**
  * Custom light/dark theme toggle and mobile-first responsive layout with collapsible navigation drawer.

---

## Tech Stack

* **Frontend:** React 19, Vite, React Router DOM, Custom CSS3 (Atelier Luxury Design System)
* **State Management:** Zustand (`useZustandStore`) + React Context (`AppContext`)
* **Backend & Database:** Supabase (PostgreSQL, Relational Schema: `profiles`, `posts`, `skills`, `post_skills`, `post_likes`, `saved_posts`, `comments`)
* **Deployment & CI/CD:** GitHub + Vercel (Continuous Deployment with SPA routing via `vercel.json`)

---

## Database Schema Overview

* `profiles` — User identity, username, college, follower counts, and `role` (`admin` / `user`)
* `posts` — Post captions, image URLs, like counters, timestamps, and foreign key to `profiles`
* `skills` & `post_skills` — Normalized many-to-many skill tagging system
* `post_likes`, `saved_posts`, `comments` — Relational engagement tables linked by `post_id` and `user_id`

---

## Local Setup & Installation

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/g5-0148/feeProject.git](https://github.com/g5-0148/feeProject.git)
   cd feeProject
