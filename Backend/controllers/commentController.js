import Comment from "../models/commentModel.js";

export const addComment = async (req, res) => {
    try {
        const { postId, userId, text } = req.body;
        const comment = new Comment({ post: postId, user: userId, text });
        await comment.save();
        await comment.populate("user", "username image");
        res.json(comment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getCommentsByPost = async (req, res) => {
    try {
        const { postId } = req.params;
        const comments = await Comment.find({ post: postId })
            .populate("user", "username image")
            .sort({ createdAt: 1 });
        res.json(comments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
