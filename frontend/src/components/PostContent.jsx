// src/components/PostContent.jsx
import React, { useEffect, useState } from "react";
import { Heart, MessageCircle, Send, Trash2 } from "lucide-react";
import FullScreenImage from "./FullScreenImage";
import { getCommentsByPost } from "../services/commentService";

const PostContent = ({
  post,
  handleLike,
  handleComment,
  currentUserId,
  canDelete = false,
  onDelete,
}) => {
  const [showComments, setShowComments] = useState(false);
  const [showFullImage, setShowFullImage] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likes?.length || 0);
  const [hasLiked, setHasLiked] = useState(false);
  const [likeBusy, setLikeBusy] = useState(false);
  const [comments, setComments] = useState(post.comments || []);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [commentBusy, setCommentBusy] = useState(false);
  const author = post.user || {};

  useEffect(() => {
    const likeArray = post.likes || [];
    setLikesCount(likeArray.length || 0);
    if (currentUserId) {
      const liked = likeArray.some((likeUser) => {
        const likeId = typeof likeUser === "string" ? likeUser : likeUser?._id;
        return likeId === currentUserId;
      });
      setHasLiked(liked);
    } else {
      setHasLiked(false);
    }
  }, [post.likes, currentUserId, post._id]);

  useEffect(() => {
    setComments(post.comments || []);
  }, [post.comments, post._id]);

  const fetchComments = async () => {
    setLoadingComments(true);
    try {
      const res = await getCommentsByPost(post._id);
      setComments(res.data || []);
    } catch (error) {
      console.error("Error loading comments", error);
    } finally {
      setLoadingComments(false);
    }
  };

  const toggleComments = async () => {
    const next = !showComments;
    setShowComments(next);
    if (next) {
      await fetchComments();
    }
  };

  const onLikeClick = async () => {
    if (!handleLike || likeBusy) return;
    const optimisticLiked = !hasLiked;
    setHasLiked(optimisticLiked);
    setLikesCount((prev) => Math.max(0, prev + (optimisticLiked ? 1 : -1)));

    setLikeBusy(true);
    try {
      await handleLike(post._id);
    } catch (error) {
      console.error("Error liking post", error);
      setHasLiked(!optimisticLiked);
      setLikesCount((prev) => Math.max(0, prev + (optimisticLiked ? -1 : 1)));
    } finally {
      setLikeBusy(false);
    }
  };

  const submitComment = async (event) => {
    event.preventDefault();
    if (!handleComment || !commentText.trim() || commentBusy) return;
    setCommentBusy(true);
    try {
      await handleComment(post._id, commentText.trim());
      setCommentText("");
      await fetchComments();
    } catch (error) {
      console.error("Error adding comment", error);
    } finally {
      setCommentBusy(false);
    }
  };

  const handleDeleteClick = () => {
    if (onDelete) {
      onDelete(post._id);
    }
  };

  return (
    <div className="bg-white shadow-md rounded-2xl p-4 mb-6">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center">
          <img
            src={
              author.image ||
              author.profilePic ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                author.username || "User"
              )}&background=4f46e5&color=fff`
            }
            alt="profile"
            className="w-10 h-10 rounded-full mr-3 object-cover"
          />
          <div>
            <h3 className="font-semibold text-gray-800">
              {author.username || author.name || "Unknown"}
            </h3>
            {post.createdAt && (
              <p className="text-xs text-gray-400">
                {new Date(post.createdAt).toLocaleString()}
              </p>
            )}
          </div>
        </div>
        {canDelete && (
          <button
            type="button"
            onClick={handleDeleteClick}
            className="text-red-500 hover:text-red-600 flex items-center gap-1 text-sm"
            aria-label="Delete post"
          >
            <Trash2 size={18} />
            Delete
          </button>
        )}
      </div>
      <p className="text-gray-700 mb-3">{post.content}</p>
      {post.image && (
        <>
          <img
            src={post.image}
            alt="post"
            onClick={() => setShowFullImage(true)}
            className="w-full rounded-xl cursor-pointer transition-transform "
          />
          {showFullImage && (
            <FullScreenImage
              imageUrl={post.image}
              onClose={() => setShowFullImage(false)}
            />
          )}
        </>
      )}

      <div className="flex items-center gap-6 mt-3">
        <button
          onClick={onLikeClick}
          disabled={likeBusy}
          className={`flex items-center gap-1 ${
            hasLiked ? "text-pink-600" : "text-gray-600 hover:text-pink-600"
          } ${likeBusy ? "opacity-60" : ""}`}
        >
          <Heart size={20} /> {likesCount} Likes
        </button>
        <button
          className="flex items-center gap-1 text-gray-600 hover:text-blue-600"
          onClick={toggleComments}
        >
          <MessageCircle size={20} /> {comments.length} Comments
        </button>
      </div>

      {showComments && (
        <div className="mt-3 bg-gray-50 p-3 rounded-lg">
          {loadingComments ? (
            <p className="text-gray-500 text-sm">Loading comments…</p>
          ) : comments.length > 0 ? (
            comments.map((comment) => (
              <div
                key={comment._id || comment.createdAt}
                className="border-b border-gray-200 pb-2 mb-2 last:border-none last:pb-0 last:mb-0"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={
                      comment.user?.image ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        comment.user?.username || "User"
                      )}&background=312e81&color=fff`
                    }
                    alt={comment.user?.username || "Avatar"}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-medium text-gray-800">
                      {comment.user?.username || "Anonymous"}
                    </p>
                    <p className="text-gray-700 text-sm">{comment.text}</p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-sm">No comments yet.</p>
          )}

          <form onSubmit={submitComment} className="mt-3 flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(event) => setCommentText(event.target.value)}
              placeholder="Add a comment..."
              className="flex-1 px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={commentBusy || !commentText.trim()}
              className={`flex items-center gap-1 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition ${
                commentBusy || !commentText.trim()
                  ? "opacity-50 cursor-not-allowed"
                  : ""
              }`}
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default PostContent;
