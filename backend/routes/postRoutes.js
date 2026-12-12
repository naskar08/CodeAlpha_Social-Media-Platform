
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Post = require('../models/Post');

// Upload folder path
const uploadFolder = path.join(__dirname, '../uploads');

// Create uploads folder automatically if it does not exist
if (!fs.existsSync(uploadFolder)) {
    fs.mkdirSync(uploadFolder, { recursive: true });
}

// Multer storage settings
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadFolder);
    },

    filename: (req, file, cb) => {
        const uniqueName =
            Date.now() + '-' + Math.round(Math.random() * 1E9);

        cb(null, uniqueName + path.extname(file.originalname));
    }
});

// Allow only image and video files
const fileFilter = (req, file, cb) => {
    if (
        file.mimetype.startsWith('image/') ||
        file.mimetype.startsWith('video/')
    ) {
        cb(null, true);
    } else {
        cb(new Error('Only image and video files are allowed!'));
    }
};

// Multer configuration
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 50 * 1024 * 1024
    }
});

// Create Text, Photo or Video Post
router.post('/create', (req, res, next) => {
    upload.single('media')(req, res, (error) => {
        if (error) {
            return res.status(400).json({
                message: error.message
            });
        }

        next();
    });
}, async (req, res) => {
    try {
        const { userId, content } = req.body;

        if (!userId) {
            return res.status(400).json({
                message: 'User ID is required'
            });
        }

        if ((!content || !content.trim()) && !req.file) {
            return res.status(400).json({
                message: 'Write something or upload a photo/video'
            });
        }

        let mediaUrl = '';
        let mediaType = '';

        if (req.file) {
            mediaUrl = `/uploads/${req.file.filename}`;

            mediaType = req.file.mimetype.startsWith('image/')
                ? 'image'
                : 'video';
        }

        const newPost = new Post({
            user: userId,
            content: content || '',
            mediaUrl: mediaUrl,
            mediaType: mediaType
        });

        await newPost.save();

        const populatedPost = await Post.findById(newPost._id)
            .populate('user', 'name email');

        return res.status(201).json({
            message: 'Post created successfully!',
            post: populatedPost
        });

    } catch (error) {
        console.log('Create Post Error:', error);

        return res.status(500).json({
            message: error.message
        });
    }
});

// Get All Posts
router.get('/all', async (req, res) => {
    try {
        const posts = await Post.find()
            .populate('user', 'name email')
            .sort({ createdAt: -1 });

        return res.status(200).json(posts);

    } catch (error) {
        console.log('Fetch Posts Error:', error);

        return res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;