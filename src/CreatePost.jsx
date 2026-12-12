import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "./context/AppContext";
import { useZustandStore } from "./store/useZustandStore";
import { supabase } from "./lib/supabaseClient"; 

export default function CreatePost() {
  const { currentUser } = useApp();
  const { createPost } = useZustandStore();

  const [caption, setCaption] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [skillsStr, setSkillsStr] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image or screenshot file (PNG, JPG, WEBP).");
      return;
    }

    setError("");
    setImageFile(file);
    setImageUrl(""); // clear manual URL if a file is chosen
    setPreviewUrl(URL.createObjectURL(file));
  };

  const clearSelectedImage = () => {
    setImageFile(null);
    setPreviewUrl("");
    setImageUrl("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!caption.trim() || submitting) return;

    setSubmitting(true);
    setError("");

    let finalImageUrl = imageUrl.trim();

    try {
      // Upload selected screenshot/image to Supabase Storage ("post-images" bucket)
      if (imageFile) {
        const fileExt = imageFile.name.split(".").pop() || "png";
        const filePath = `${currentUser.userId}/${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from("post-images")
          .upload(filePath, imageFile, {
            cacheControl: "3600",
            upsert: false,
          });

        if (uploadError) {
          throw new Error(uploadError.message);
        }

        const { data: publicData } = supabase.storage
          .from("post-images")
          .getPublicUrl(filePath);

        finalImageUrl = publicData.publicUrl;
      }

      const skills = skillsStr
        .split(",")
        .map((s) => s.trim().replace(/^#/, ""))
        .filter(Boolean);

      await createPost({
        userId: currentUser.userId,
        caption: caption.trim(),
        image: finalImageUrl,
        skills,
      });

      navigate("/");
    } catch (err) {
      setError(err.message || "Failed to upload image. Check your post-images bucket policy.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: 640, margin: "0 auto" }}>
      <h2 style={{ fontSize: 26, fontWeight: 700, marginBottom: 6 }}>Create New Developer Post</h2>
      <p style={{ fontSize: 13.5, color: "var(--muted)", marginBottom: 20 }}>
        Share a project screenshot, code snippet preview, or learning milestone.
      </p>

      <form onSubmit={handleSubmit}>
        <div className="form-group" style={{ marginBottom: 18 }}>
          <label>Caption / Update</label>
          <textarea
            required
            rows={4}
            placeholder="What are you building or learning today?"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
          />
        </div>

        {/* Screenshot / Image File Upload */}
        <div className="form-group" style={{ marginBottom: 18 }}>
          <label>Upload Screenshot or Photo</label>
          <label
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              padding: "20px",
              borderRadius: "16px",
              border: "1.5px dashed var(--border)",
              background: "var(--surface)",
              cursor: "pointer",
              textAlign: "center",
              textTransform: "none",
              letterSpacing: "normal",
            }}
          >
            <span style={{ fontSize: 22, color: "var(--primary)" }}>⬆</span>
            <span style={{ fontSize: 13.5, fontWeight: 600, color: "var(--text)" }}>
              {imageFile ? imageFile.name : "Click to choose a screenshot or image from your device"}
            </span>
            <span style={{ fontSize: 11.5, color: "var(--muted)" }}>
              PNG, JPG, WEBP supported
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              style={{ display: "none" }}
            />
          </label>

          {/* Live Image Preview */}
          {(previewUrl || imageUrl) && (
            <div style={{ position: "relative", marginTop: 12 }}>
              <img
                src={previewUrl || imageUrl}
                alt="Post preview"
                style={{
                  width: "100%",
                  maxHeight: 280,
                  objectFit: "cover",
                  borderRadius: 16,
                  border: "1px solid var(--border)",
                }}
              />
              <button
                type="button"
                onClick={clearSelectedImage}
                className="btn"
                style={{
                  position: "absolute",
                  top: 10,
                  right: 10,
                  padding: "6px 14px",
                  fontSize: 11,
                }}
              >
                ✕ Remove
              </button>
            </div>
          )}

          {/* Optional Direct Link Fallback */}
          {!imageFile && (
            <input
              style={{ marginTop: 10 }}
              placeholder="Or paste an external image URL (optional)"
              value={imageUrl}
              onChange={(e) => {
                setImageUrl(e.target.value);
                setPreviewUrl("");
              }}
            />
          )}
        </div>

        <div className="form-group" style={{ marginBottom: 22 }}>
          <label>Skills / Tags (comma separated)</label>
          <input
            placeholder="React, JavaScript, UI/UX"
            value={skillsStr}
            onChange={(e) => setSkillsStr(e.target.value)}
          />
        </div>

        {error && (
          <div style={{ color: "var(--like)", fontSize: 13, marginBottom: 14 }}>
            {error}
          </div>
        )}

        <button
          type="submit"
          className="btn"
          disabled={submitting}
          style={{ width: "100%", padding: "13px" }}
        >
          {submitting ? "Uploading & Publishing..." : "Publish Post →"}
        </button>
      </form>
    </div>
  );
}