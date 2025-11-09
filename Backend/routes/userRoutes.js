import express from "express";
import { registerUser, loginUser, followUser } from "../controllers/userController.js";


const router = express.Router();
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/follow", followUser);

export default router;
