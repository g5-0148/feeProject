import { create } from "zustand";
import { supabase } from "../lib/supabaseClient";

export const useZustandStore = create((set, get) => ({
  posts: [],
  loading: false,
  activeFilter: "All",
  setActiveFilter: (filter) => set({ activeFilter: filter }),

  fetchPosts: async () => {
    set({ loading: true });
    const { data, error } = await supabase
      .from("posts")
      .select(`
        post_id,
        user_id,
        caption,
        image_url,
        likes_count,
        created_at,
        post_skills ( skills ( skill_name ) ),
        post_likes ( user_id ),
        saved_posts ( user_id ),
        comments (
          comment_id,
          user_id,
          comment_text,
          profiles ( name )
        )
      `)
      .order("created_at", { ascending: false });

    if (!error && data) {
      const formatted = data.map((p) => {
        const likedBy = (p.post_likes || []).map((l) => l.user_id);
        return {
          postId: p.post_id,
          userId: p.user_id,
          caption: p.caption,
          image: p.image_url,
          likes: Math.max(Number(p.likes_count) || 0, likedBy.length),
          skills: (p.post_skills || [])
            .map((ps) => ps.skills?.skill_name)
            .filter(Boolean),
          likedBy,
          savedBy: (p.saved_posts || []).map((s) => s.user_id),
          comments: (p.comments || []).map((c) => ({
            commentId: c.comment_id,
            userId: c.user_id,
            userName: c.profiles?.name || "User",
            commentText: c.comment_text,
          })),
        };
      });
      set({ posts: formatted });
    }
    set({ loading: false });
  },

  createPost: async ({ userId, caption, image, skills }) => {
    const { data: insertedPost, error } = await supabase
      .from("posts")
      .insert({ user_id: userId, caption, image_url: image })
      .select()
      .single();

    if (error || !insertedPost) {
      console.error("Post insert error:", error);
      return;
    }

    for (const skillName of skills) {
      let { data: skillRow } = await supabase
        .from("skills")
        .select("skill_id")
        .ilike("skill_name", skillName)
        .maybeSingle();

      if (!skillRow) {
        const { data: newSkill, error: skillErr } = await supabase
          .from("skills")
          .insert({ skill_name: skillName })
          .select("skill_id")
          .single();

        if (skillErr) {
          console.error("Skill insert error:", skillErr);
          continue;
        }
        skillRow = newSkill;
      }

      if (skillRow?.skill_id) {
        const { error: linkErr } = await supabase
          .from("post_skills")
          .insert({ post_id: insertedPost.post_id, skill_id: skillRow.skill_id });

        if (linkErr) console.error("post_skills link error:", linkErr);
      }
    }

    await get().fetchPosts();
  },

  updatePost: async (postId, { caption, skills }) => {
    const { error } = await supabase
      .from("posts")
      .update({ caption })
      .eq("post_id", postId);

    if (error) {
      console.error("Post update error:", error);
      return false;
    }

    await supabase.from("post_skills").delete().eq("post_id", postId);

    for (const skillName of skills) {
      let { data: skillRow } = await supabase
        .from("skills")
        .select("skill_id")
        .ilike("skill_name", skillName)
        .maybeSingle();

      if (!skillRow) {
        const { data: newSkill } = await supabase
          .from("skills")
          .insert({ skill_name: skillName })
          .select("skill_id")
          .single();
        skillRow = newSkill;
      }

      if (skillRow?.skill_id) {
        await supabase
          .from("post_skills")
          .insert({ post_id: postId, skill_id: skillRow.skill_id });
      }
    }

    await get().fetchPosts();
    return true;
  },

  deletePost: async (postId) => {
    await supabase.from("posts").delete().eq("post_id", postId);
    set({ posts: get().posts.filter((p) => p.postId !== postId) });
  },

  toggleLike: async (postId, userId) => {
    if (!userId) return;
    const post = get().posts.find((p) => p.postId === postId);
    const alreadyLiked = (post?.likedBy || []).includes(userId);

    if (alreadyLiked) {
      await supabase
        .from("post_likes")
        .delete()
        .match({ post_id: postId, user_id: userId });
    } else {
      await supabase
        .from("post_likes")
        .insert({ post_id: postId, user_id: userId });
    }
    await get().fetchPosts();
  },

  toggleSave: async (postId, userId) => {
    if (!userId) return;
    const post = get().posts.find((p) => p.postId === postId);
    const alreadySaved = (post?.savedBy || []).includes(userId);

    if (alreadySaved) {
      await supabase
        .from("saved_posts")
        .delete()
        .match({ post_id: postId, user_id: userId });
    } else {
      await supabase
        .from("saved_posts")
        .insert({ post_id: postId, user_id: userId });
    }
    await get().fetchPosts();
  },

  addComment: async (postId, userId, _userName, commentText) => {
    if (!userId || !commentText.trim()) return;
    await supabase.from("comments").insert({
      post_id: postId,
      user_id: userId,
      comment_text: commentText.trim(),
    });
    await get().fetchPosts();
  },
}));