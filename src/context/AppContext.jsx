import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";

const AppContext = createContext();

export function AppProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [theme, setTheme] = useState(() => localStorage.getItem("skillsphere_theme") || "dark");
  const [isAuthenticating, setIsAuthenticating] = useState(true);
  const [authStepMessage, setAuthStepMessage] = useState("Restoring session...");

  useEffect(() => {
    if (theme === "dark") {
      document.body.classList.add("dark");
    } else {
      document.body.classList.remove("dark");
    }
    localStorage.setItem("skillsphere_theme", theme);
  }, [theme]);

const fetchUsersAndFollows = async (activeUserId) => {
    const { data: profiles, error } = await supabase
      .from("profiles")
      .select(`
        user_id,
        name,
        username,
        bio,
        college,
        followers_count,
        following_count,
        role,
        user_skills ( skills ( skill_name ) )
      `);

    if (error || !profiles) return;

    let followingSet = new Set();
    if (activeUserId) {
      const { data: followRows } = await supabase
        .from("follows")
        .select("following_id")
        .eq("follower_id", activeUserId);
      followingSet = new Set((followRows || []).map((r) => r.following_id));
    }

    const formatted = profiles.map((p) => ({
      userId: p.user_id,
      name: p.name,
      username: p.username,
      bio: p.bio,
      college: p.college,
      followers: p.followers_count || 0,
      following: p.following_count || 0,
      role: p.role || "user",
      isFollowing: followingSet.has(p.user_id),
      skills: (p.user_skills || []).map((us) => us.skills?.skill_name).filter(Boolean),
    }));

    setUsers(formatted);
    if (activeUserId) {
      const me = formatted.find((u) => u.userId === activeUserId) || null;
      setCurrentUser(me);
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        await fetchUsersAndFollows(session.user.id);
      }
      setIsAuthenticating(false);
      setAuthStepMessage("");
  };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const uid = session?.user?.id || null;
      if (uid) {
        await fetchUsersAndFollows(uid);
      } else {
        setCurrentUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const toggleTheme = () => setTheme((t) => (t === "light" ? "dark" : "light"));

  const loginUser = async (email, password) => {
    setIsAuthenticating(true);
    setAuthStepMessage("Verifying credentials...");

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.user) {
      setIsAuthenticating(false);
      setAuthStepMessage("");
      return false;
    }

    setAuthStepMessage("Loading developer profile...");
    await fetchUsersAndFollows(data.user.id);
    setIsAuthenticating(false);
    setAuthStepMessage("");
    return true;
  };

  const signupUser = async (newUser) => {
    setIsAuthenticating(true);
    setAuthStepMessage("Creating your account...");

    const { data, error } = await supabase.auth.signUp({
      email: newUser.email.trim(),
      password: newUser.password,
      options: {
        data: {
          name: newUser.name.trim(),
          username: newUser.username.trim().toLowerCase(),
          college: newUser.college.trim(),
          bio: newUser.bio.trim(),
        },
      },
    });

    if (error || !data.user) {
      setIsAuthenticating(false);
      setAuthStepMessage("");
      return false;
    }

    await fetchUsersAndFollows(data.user.id);
    setIsAuthenticating(false);
    setAuthStepMessage("");
    return true;
  };

  const logoutUser = async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
  };

  const handleFollow = async (targetUserId) => {
    if (!currentUser || currentUser.userId === targetUserId) return;
    const target = users.find((u) => u.userId === targetUserId);
    if (!target) return;

    if (target.isFollowing) {
      await supabase
        .from("follows")
        .delete()
        .match({ follower_id: currentUser.userId, following_id: targetUserId });
    } else {
      await supabase
        .from("follows")
        .insert({ follower_id: currentUser.userId, following_id: targetUserId });
    }

    await fetchUsersAndFollows(currentUser.userId);
  };

  return (
    <AppContext.Provider
      value={{
        users,
        currentUser,
        theme,
        isAuthenticating,
        authStepMessage,
        toggleTheme,
        loginUser,
        signupUser,
        logoutUser,
        handleFollow,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}