import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPost } from "../services/postService";
import mediaUpload from "../../utils/mediaUpload";

export default function CreatePostPage() {
  const [content, setContent] = useState("");
  const [images, setImages] = useState([]); // fixed missing state
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content.trim()) {
      alert("Please enter some content for your post.");
      return;
    }

    setLoading(true);
    try {
      let uploadedUrls = [];

      // Upload each image to Supabase (if any)
      if (images.length > 0) {
        for (const file of images) {
          const url = await mediaUpload(file);
          uploadedUrls.push(url);
        }
      }

      // Create the post
      await createPost({
        userId: user._id,
        content,
        image: uploadedUrls[0] || "", // assuming one image for now
      });

      alert("✅ Post created successfully!");
      navigate("/home");
    } catch (err) {
      console.error("Error creating post:", err);
      alert("❌ Failed to create post.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-6">
      <div className="bg-white w-full max-w-md p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold text-center mb-6">
          ✍️ Create a New Post
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your mind?"
            className="w-full border rounded-lg p-3 h-32 resize-none focus:ring-2 focus:ring-blue-400 focus:outline-none"
          />

          {/* Image Upload */}
          <input
            type="file"
            onChange={(e) => setImages(e.target.files)}
            multiple
            accept="image/*"
            className="w-full border border-gray-300 rounded-lg px-4 py-2 mb-2 cursor-pointer file:mr-3 file:py-1 file:px-3 file:border-0 file:bg-green-500 file:text-white file:rounded-lg hover:file:bg-green-600"
          />

          {/* Show selected file names */}
          {images && images.length > 0 && (
            <div className="mt-2 text-sm text-gray-600">
              Selected:{" "}
              {Array.from(images)
                .map((f) => f.name)
                .join(", ")}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition"
          >
            {loading ? "Posting..." : "Post"}
          </button>
        </form>
      </div>
    </div>
  );
}
