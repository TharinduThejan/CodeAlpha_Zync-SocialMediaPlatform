import api from "./api";

export const getAllPosts = () => api.get("/posts");
export const createPost = (data) => api.post("/posts", data);
export const likePost = (data) => api.post("/posts/like", data);
export const deletePost = (postId, userId) =>
    api.delete(`/posts/${postId}`, { data: { userId } });
