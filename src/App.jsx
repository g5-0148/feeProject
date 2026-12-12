import React, { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from "react-router-dom";
import { AppProvider, useApp } from "./context/AppContext";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import ProtectedRoute from "./components/ProtectedRoute";

const Home = lazy(() => import("./Home"));
const Explore = lazy(() => import("./Explore"));
const CreatePost = lazy(() => import("./CreatePost"));
const Saved = lazy(() => import("./Saved"));
const Profile = lazy(() => import("./Profile"));
const JsHub = lazy(() => import("./JSConceptsHub"));
const Login = lazy(() => import("./Login"));
const Signup = lazy(() => import("./Signup"));

function NotFound() {
  return (
    <div
      className="card"
      style={{
        textAlign: "center",
        padding: "56px 28px",
        maxWidth: "560px",
        margin: "24px auto",
      }}
    >
      <div
        style={{
          fontSize: "64px",
          fontWeight: 700,
          lineHeight: 1,
          color: "var(--primary)",
          fontFamily: "'Cormorant Garamond', Georgia, serif",
          marginBottom: "10px",
        }}
      >
        404
      </div>
      <h2 style={{ fontSize: "26px", marginBottom: "8px" }}>Page Not Found</h2>
      <p style={{ color: "var(--muted)", fontSize: "14px", marginBottom: "24px" }}>
        The route you entered doesn’t exist in SkillSphere or may have been moved.
      </p>
      <Link to="/" className="btn">
        Back to Home →
      </Link>
    </div>
  );
}

function AppLayout() {
  const { currentUser, isAuthenticating } = useApp();

  if (isAuthenticating) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", color: "var(--muted)" }}>
        Loading SkillSphere...
      </div>
    );
  }

  return (
    <>
      {currentUser && <Navbar />}
      <div className={currentUser ? "app-layout" : ""}>
        {currentUser && <Sidebar />}
        <main className={currentUser ? "main-content" : ""}>
          <Suspense
            fallback={
              <div className="card" style={{ padding: "24px", textAlign: "center", color: "var(--muted)" }}>
                Loading view...
              </div>
            }
          >
            <Routes>
              <Route path="/login" element={currentUser ? <Navigate to="/" replace /> : <Login />} />
              <Route path="/signup" element={currentUser ? <Navigate to="/" replace /> : <Signup />} />
              <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
              <Route path="/explore" element={<ProtectedRoute><Explore /></ProtectedRoute>} />
              <Route path="/create" element={<ProtectedRoute><CreatePost /></ProtectedRoute>} />
              <Route path="/saved" element={<ProtectedRoute><Saved /></ProtectedRoute>} />
              <Route path="/profile/:userId" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="/js-hub" element={<ProtectedRoute><JsHub /></ProtectedRoute>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Router>
        <AppLayout />
      </Router>
    </AppProvider>
  );
}