const express = require('express');
const router = express.Router();
const Post = require('../models/Post');

// Like a Post
router.post('/:postId/like', async (req, res) => {
    try {
        const { userId } = req.body;
        const { postId } = req.params;

        if (!userId) {
            return res.status(400).json({
                message: 'User ID is required'
            });
        }

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                message: 'Post not found'
            });
        }

        if (post.likes.includes(userId)) {
            return res.status(400).json({
                message: 'You already liked this post'
            });
        }

        post.likes.push(userId);
        await post.save();

        res.status(200).json({
            message: 'Post liked successfully!',
            likes: post.likes.length
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;