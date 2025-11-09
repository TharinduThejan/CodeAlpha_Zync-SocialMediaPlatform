import express from "express";
import { createPost, getAllPosts, likePost, deletePost } from "../controllers/postController.js";

const router = express.Router();

router.post("/", createPost);
router.get("/", getAllPosts);
router.post("/like", likePost);
router.delete("/:postId", deletePost);

export default router;
