import User from "../models/userModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const sanitizeUser = (user) => {
    if (!user) return null;
    const { password, __v, ...rest } = user.toObject ? user.toObject() : user;
    return rest;
};

export const registerUser = async (req, res) => {
    try {
        const { username, email, password, image } = req.body;
        if (!username || !email || !password) {
            return res.status(400).json({ message: "Username, email and password are required" });
        }

        const existingUser = await User.findOne({ $or: [{ email }, { username }] });
        if (existingUser) {
            return res.status(400).json({ message: "Email or username already in use" });
        }

        const hashed = await bcrypt.hash(password, 10);
        const newUser = new User({ username, email, image, password: hashed });
        await newUser.save();
        const safeUser = sanitizeUser(newUser);
        res.status(201).json({ message: "User registered successfully", user: safeUser });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: "User not found" });
        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(400).json({ message: "Invalid password" });

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
        const safeUser = sanitizeUser(user);
        res.json({ token, user: safeUser });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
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

export const getUserProfile = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findById(id).select("-password");
        if (!user) return res.status(404).json({ message: "User not found" });
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateUserProfile = async (req, res) => {
    try {
        const { id } = req.params;
        const { username, bio, image } = req.body;

        const updates = {};

        if (username) {
            const existing = await User.findOne({ username, _id: { $ne: id } });
            if (existing) {
                return res.status(400).json({ message: "Username already taken" });
            }
            updates.username = username;
        }

        if (bio !== undefined) updates.bio = bio;
        if (image !== undefined) updates.image = image;

        const updatedUser = await User.findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true,
            select: "-password"
        });

        if (!updatedUser) return res.status(404).json({ message: "User not found" });

        res.json(updatedUser);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
