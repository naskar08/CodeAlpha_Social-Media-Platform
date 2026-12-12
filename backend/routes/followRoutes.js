
const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Search Users
router.get('/search', async (req, res) => {
    try {
        const query = req.query.q;

        if (!query || !query.trim()) {
            return res.json([]);
        }

        const users = await User.find({
            name: { $regex: query.trim(), $options: 'i' }
        }).select('name email bio profilePicture');

        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get Following List
router.get('/following/:userId', async (req, res) => {
    try {
        const user = await User.findById(req.params.userId)
            .populate('following', 'name email bio profilePicture');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(user.following);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get Followers List
router.get('/followers/:userId', async (req, res) => {
    try {
        const user = await User.findById(req.params.userId)
            .populate('followers', 'name email bio profilePicture');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(user.followers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Follow User
router.post('/:userId/follow', async (req, res) => {
    try {
        const targetUser = await User.findById(req.params.userId);
        const currentUser = await User.findById(req.body.currentUserId);

        if (!targetUser || !currentUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (String(targetUser._id) === String(currentUser._id)) {
            return res.status(400).json({
                message: 'You cannot follow yourself'
            });
        }

        if (currentUser.following.some(
            id => String(id) === String(targetUser._id)
        )) {
            return res.status(400).json({
                message: 'Already following this user'
            });
        }

        currentUser.following.push(targetUser._id);
        targetUser.followers.push(currentUser._id);

        await currentUser.save();
        await targetUser.save();

        res.json({ message: 'User followed successfully!' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Unfollow User
router.post('/:userId/unfollow', async (req, res) => {
    try {
        const targetUser = await User.findById(req.params.userId);
        const currentUser = await User.findById(req.body.currentUserId);

        if (!targetUser || !currentUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        currentUser.following = currentUser.following.filter(
            id => String(id) !== String(targetUser._id)
        );

        targetUser.followers = targetUser.followers.filter(
            id => String(id) !== String(currentUser._id)
        );

        await currentUser.save();
        await targetUser.save();

        res.json({ message: 'User unfollowed successfully!' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
