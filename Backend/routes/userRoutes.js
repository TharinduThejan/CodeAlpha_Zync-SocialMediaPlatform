import express from "express";
import {
    registerUser,
    loginUser,
    followUser,
    getUserProfile,
    updateUserProfile
} from "../controllers/userController.js";


const router = express.Router();
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/follow", followUser);
router.get("/:id", getUserProfile);
router.put("/:id", updateUserProfile);

export default router;
