import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { getUserProfile, updateUserProfile } from "../services/userService";
import {
  getAllPosts,
  likePost,
  deletePost as deletePostApi,
} from "../services/postService";
import { addComment } from "../services/commentService";
import PostCard from "../components/PostCard";
import mediaUpload from "../../utils/mediaUpload";

export default function ProfilePage() {
  const navigate = useNavigate();
  const storedUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch (error) {
      console.error("Failed to parse stored user", error);
      return null;
    }
  }, []);

  const [profile, setProfile] = useState(null);
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    if (!storedUser) {
      navigate("/");
    }
  }, [storedUser, navigate]);

  useEffect(() => {
    if (!storedUser?._id) return;
    const fetchData = async () => {
      setLoading(true);
      try {
        const [profileRes, postsRes] = await Promise.all([
          getUserProfile(storedUser._id),
          getAllPosts(),
        ]);
        setProfile(profileRes.data);
        setUsername(profileRes.data.username);
        setBio(profileRes.data.bio || "");
        setPosts(postsRes.data || []);
      } catch (error) {
        console.error("Failed to load profile", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [storedUser]);

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  const userPosts = useMemo(() => {
    if (!profile) return [];
    return posts.filter((post) => {
      if (!post.user) return false;
      if (typeof post.user === "string") return post.user === profile._id;
      return post.user?._id === profile._id;
    });
  }, [posts, profile]);

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0] || null;
    setAvatarFile(file);
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarPreview(file ? URL.createObjectURL(file) : "");
  };

  const resetAvatar = () => {
    setAvatarFile(null);
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarPreview("");
  };

  const refreshPosts = async () => {
    try {
      const res = await getAllPosts();
      setPosts(res.data || []);
    } catch (error) {
      console.error("Error refreshing posts", error);
    }
  };

  const handleLike = async (postId) => {
    if (!storedUser?._id) return;
    try {
      await likePost({ postId, userId: storedUser._id });
      await refreshPosts();
    } catch (error) {
      console.error("Error liking post", error);
    }
  };

  const handleComment = async (postId, text) => {
    if (!storedUser?._id || !text.trim()) return;
    try {
      await addComment({ postId, userId: storedUser._id, text });
      await refreshPosts();
    } catch (error) {
      console.error("Error adding comment", error);
    }
  };

  const handleDeletePost = async (postId) => {
    if (!storedUser?._id) return;
    const confirmDelete = window.confirm("Delete this post permanently?");
    if (!confirmDelete) return;
    try {
      await deletePostApi(postId);
      setPosts((prev) => prev.filter((post) => post._id !== postId));
    } catch (error) {
      console.error("Error deleting post", error);
      const message =
        error?.response?.data?.message || "Failed to delete the post";
      alert(message);
    }
  };

  const handleUpdateProfile = async (event) => {
    event.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      let imageUrl = profile.image || "";
      if (avatarFile) {
        imageUrl = await mediaUpload(avatarFile);
      }

      const res = await updateUserProfile(profile._id, {
        username,
        bio,
        image: imageUrl,
      });
      setProfile(res.data);
      localStorage.setItem("user", JSON.stringify(res.data));
      setAvatarFile(null);
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
        setAvatarPreview("");
      }
      alert("Profile updated successfully");
    } catch (error) {
      const message =
        error?.response?.data?.message || "Failed to update profile";
      alert(message);
    } finally {
      setSaving(false);
    }
  };

  if (!storedUser) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link to="/home" className="text-xl font-bold text-slate-800">
            ← Back to Feed
          </Link>
          <div className="flex items-center gap-3">
            <img
              src={
                profile?.image ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  profile?.username || "User"
                )}&background=4f46e5&color=fff`
              }
              alt={profile?.username}
              className="w-10 h-10 rounded-full object-cover"
            />
            <span className="font-semibold text-slate-700">
              {profile?.username}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        {loading ? (
          <div className="bg-white rounded-2xl shadow-sm p-10 text-center text-slate-500">
            Loading profile…
          </div>
        ) : (
          <div className="space-y-10">
            <section className="bg-white rounded-2xl shadow-sm p-8 grid md:grid-cols-[300px,1fr] gap-8">
              <div className="flex flex-col items-center text-center gap-4">
                <img
                  src={
                    avatarPreview ||
                    profile?.image ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      profile?.username || "User"
                    )}&background=312e81&color=fff`
                  }
                  alt="Profile"
                  className="w-40 h-40 rounded-full object-cover shadow"
                />
                <label className="cursor-pointer text-indigo-600 hover:text-indigo-700 text-sm font-medium">
                  Change photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </label>
                {avatarPreview && (
                  <button
                    type="button"
                    onClick={resetAvatar}
                    className="text-xs text-red-500 hover:underline"
                  >
                    Remove new photo
                  </button>
                )}
                <button
                  onClick={() => {
                    localStorage.removeItem("token");
                    navigate("/");
                  }}
                  className="cursor-pointer text-red-600 hover:text-red-800 text-sm font-medium"
                >
                  Logout
                </button>
                <div className="grid grid-cols-3 gap-4 w-full mt-4">
                  <Stat label="Posts" value={userPosts.length} />
                  <Stat
                    label="Followers"
                    value={profile?.followers?.length || 0}
                  />
                  <Stat
                    label="Following"
                    value={profile?.following?.length || 0}
                  />
                </div>
              </div>

              <form className="space-y-6" onSubmit={handleUpdateProfile}>
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-2">
                    Username
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    className="w-full border border-slate-200 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-2">
                    Bio
                  </label>
                  <textarea
                    value={bio}
                    onChange={(event) => setBio(event.target.value)}
                    rows={4}
                    className="w-full border border-slate-200 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Tell the world about yourself"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Save changes"}
                  </button>
                </div>
              </form>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-slate-800 mb-4">
                Your posts
              </h2>
              {userPosts.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm p-10 text-center text-slate-500">
                  You haven't shared anything yet. Create your first post from
                  the feed!
                </div>
              ) : (
                <div className="space-y-6">
                  {userPosts.map((post) => (
                    <PostCard
                      key={post._id}
                      post={post}
                      handleLike={handleLike}
                      handleComment={handleComment}
                      currentUserId={storedUser?._id}
                      canDelete
                      onDelete={handleDeletePost}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="bg-slate-100 rounded-xl py-3">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-lg font-semibold text-slate-800">{value}</p>
    </div>
  );
}
