import api from "./api";

export const addComment = (data) => api.post("/comments", data);
export const getCommentsByPost = (postId) => api.get(`/comments/${postId}`);
