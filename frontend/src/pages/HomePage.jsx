// import { useEffect, useState } from "react";
// import { Link } from "react-router-dom";
// import { getAllPosts, likePost } from "../services/postService";
// import { addComment } from "../services/commentService";
// import PostCard from "../components/PostCard";

// export default function HomePage() {
//   const [posts, setPosts] = useState([]);
//   const user = JSON.parse(localStorage.getItem("user"));

//   useEffect(() => {
//     loadPosts();
//   }, []);

//   const loadPosts = async () => {
//     try {
//       const res = await getAllPosts();
//       setPosts(res.data);
//     } catch (err) {
//       console.error("Error loading posts:", err);
//     }
//   };

//   const handleLike = async (postId) => {
//     try {
//       await likePost({ postId, userId: user._id });
//       loadPosts();
//     } catch (err) {
//       console.error("Error liking post:", err);
//     }
//   };

//   const handleComment = async (postId, text) => {
//     if (!text.trim()) return;
//     try {
//       await addComment({ postId, userId: user._id, text });
//       loadPosts();
//     } catch (err) {
//       console.error("Error adding comment:", err);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-100 flex flex-col items-center">
//       {/* Navbar */}
//       <nav className="w-full bg-white shadow-md py-4 px-6 flex justify-between items-center sticky top-0 z-10">
//         <h1 className="text-2xl font-bold text-blue-600">Zync</h1>
//         <div className="flex items-center space-x-4">
//           <Link
//             to="/create-post"
//             className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
//           >
//             ➕ Create Post
//           </Link>
//           <span className="font-medium text-gray-700">👋 {user.username}</span>
//         </div>
//       </nav>

//       {/* Feed */}
//       <div className="w-full max-w-2xl mt-6 space-y-6 px-4">
//         {posts.length === 0 ? (
//           <div className="text-center text-gray-500 mt-10">
//             No posts yet. Be the first to share something!
//           </div>
//         ) : (
//           posts.map((post) => (
//             <PostCard
//               key={post._id}
//               post={post}
//               handleLike={handleLike}
//               handleComment={handleComment}
//               currentUserId={user?._id}
//             />
//           ))
//         )}
//       </div>
//     </div>
//   );
// }

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllPosts, likePost } from "../services/postService";
import { addComment } from "../services/commentService";
import PostCard from "../components/PostCard";

export default function HomePage() {
  const [posts, setPosts] = useState([]);
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      const res = await getAllPosts();
      setPosts(res.data);
    } catch (err) {
      console.error("Error loading posts:", err);
    }
  };

  const handleLike = async (postId) => {
    try {
      await likePost({ postId, userId: user._id });
      loadPosts();
    } catch (err) {
      console.error("Error liking post:", err);
    }
  };

  const handleComment = async (postId, text) => {
    if (!text.trim()) return;
    try {
      await addComment({ postId, userId: user._id, text });
      loadPosts();
    } catch (err) {
      console.error("Error adding comment:", err);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 via-blue-50 to-purple-50">
      {/* Navbar with Glass Effect */}
      <nav className="w-full bg-white/80 backdrop-blur-lg shadow-lg border-b border-gray-200/50 py-4 px-6 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-linear-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-xl">Z</span>
          </div>
          <h1 className="text-3xl font-bold bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Zync
          </h1>
        </div>
        <div className="flex items-center space-x-6">
          <Link
            to="/create-post"
            className="group relative bg-linear-to-r from-blue-500 to-purple-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:shadow-xl hover:scale-105 transition-all duration-300 flex items-center space-x-2"
          >
            <span className="text-lg">➕</span>
            <span>Create Post</span>
          </Link>
          <Link
            to="/profile"
            className="flex items-center space-x-2 bg-linear-to-r from-gray-100 to-gray-200 px-4 py-2 rounded-full hover:shadow-lg transition"
          >
            <img
              src={
                user.image ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  user.username
                )}&background=4f46e5&color=fff`
              }
              alt={user.username}
              className="w-9 h-9 rounded-full object-cover shadow"
            />
            <span className="font-semibold text-gray-800">{user.username}</span>
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <div className="w-full max-w-4xl mx-auto mt-8 px-4 pb-12">
        {/* Welcome Card */}
        <div className="bg-linear-to-r from-blue-500 to-purple-600 rounded-2xl shadow-2xl p-8 mb-8 text-white">
          <h2 className="text-3xl font-bold mb-2">
            Welcome back, {user.username}! 👋
          </h2>
          <p className="text-blue-100 text-lg">
            Share your thoughts, connect with friends, and explore amazing
            content.
          </p>
        </div>

        {/* Feed Section */}
        <div className="space-y-6">
          {posts.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
              <div className="w-24 h-24 bg-linear-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-5xl">📝</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-3">
                No posts yet
              </h3>
              <p className="text-gray-500 text-lg mb-6">
                Be the first to share something amazing with the community!
              </p>
              <Link
                to="/create-post"
                className="inline-block bg-linear-to-r from-blue-500 to-purple-600 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-xl hover:scale-105 transition-all duration-300"
              >
                Create Your First Post
              </Link>
            </div>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                handleLike={handleLike}
                handleComment={handleComment}
                currentUserId={user?._id}
              />
            ))
          )}
        </div>
      </div>

      {/* Floating Action Button for Mobile */}
      <Link
        to="/create-post"
        className="fixed bottom-8 right-8 w-16 h-16 bg-linear-to-r from-blue-500 to-purple-600 rounded-full shadow-2xl flex items-center justify-center text-white text-2xl hover:scale-110 transition-transform duration-300 md:hidden"
      >
        ➕
      </Link>
    </div>
  );
}
