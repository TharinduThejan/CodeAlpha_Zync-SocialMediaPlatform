import React from "react";
import PostContent from "./PostContent";

const PostCard = ({
  post,
  handleLike,
  handleComment,
  currentUserId,
  canDelete = false,
  onDelete,
}) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition">
      <PostContent
        post={post}
        handleLike={handleLike}
        handleComment={handleComment}
        currentUserId={currentUserId}
        canDelete={canDelete}
        onDelete={onDelete}
      />
    </div>
  );
};

export default PostCard;
