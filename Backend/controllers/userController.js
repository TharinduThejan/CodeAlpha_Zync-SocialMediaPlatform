import User from "../models/userModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const registerUser = async (req, res) => {
    const { username, email, password } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    const newUser = new User({ username, email, password: hashed });
    await newUser.save();
    res.json({ message: "User registered successfully" });
};

export const loginUser = async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: "Invalid password" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
    res.json({ token, user });
};
export const followUser = async (req, res) => {
    try {
        const { userId, targetId } = req.body; // userId = current user, targetId = who to follow
        if (userId === targetId) {
            return res.status(400).json({ message: "You cannot follow yourself" });
        }

        const user = await User.findById(userId);
        const target = await User.findById(targetId);

        if (!target) return res.status(404).json({ message: "User not found" });

        const isFollowing = user.following.includes(targetId);

        if (isFollowing) {
            user.following.pull(targetId);
            target.followers.pull(userId);
        } else {
            user.following.push(targetId);
            target.followers.push(userId);
        }

        await user.save();
        await target.save();

        res.json({ message: isFollowing ? "Unfollowed" : "Followed" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
