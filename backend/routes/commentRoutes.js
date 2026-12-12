const express = require('express');
const router = express.Router();
const Comment = require('../models/Comment');

// Add a Comment
router.post('/:postId/add', async (req, res) => {
    try {
        const { userId, text } = req.body;
        const { postId } = req.params;

        if (!userId || !text) {
            return res.status(400).json({
                message: 'User ID and comment are required'
            });
        }

        const newComment = new Comment({
            post: postId,
            user: userId,
            text: text
        });

        await newComment.save();

        res.status(201).json({
            message: 'Comment added successfully!',
            comment: newComment
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Get All Comments of a Post
router.get('/:postId/all', async (req, res) => {
    try {
        const comments = await Comment.find({
            post: req.params.postId
        })
        .populate('user', 'name')
        .sort({ createdAt: -1 });

        res.status(200).json(comments);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;