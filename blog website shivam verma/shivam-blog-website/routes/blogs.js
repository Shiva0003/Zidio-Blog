const express = require('express');
const { body, validationResult, query } = require('express-validator');
const BlogPost = require('../models/BlogPost');
const Comment = require('../models/Comment');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');
const { uploadPostImage, handleUploadError } = require('../middleware/upload');

const router = express.Router();

// Validation middleware
const blogPostValidation = [
    body('title')
        .trim()
        .isLength({ min: 5, max: 200 })
        .withMessage('Title must be between 5 and 200 characters'),
    body('content')
        .trim()
        .isLength({ min: 50 })
        .withMessage('Content must be at least 50 characters long'),
    body('category')
        .isIn(['Technology', 'Lifestyle', 'Travel', 'Food', 'Health', 'Business', 'Education', 'Other'])
        .withMessage('Invalid category'),
    body('tags')
        .optional()
        .isArray()
        .withMessage('Tags must be an array'),
    body('status')
        .optional()
        .isIn(['draft', 'published', 'archived'])
        .withMessage('Invalid status')
];

// Get all published blog posts (public route)
router.get('/', optionalAuth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const category = req.query.category;
        const tag = req.query.tag;
        const search = req.query.search;
        const sort = req.query.sort || 'latest'; // latest, oldest, popular

        // Build query
        let query = { status: 'published' };

        if (category) {
            query.category = category;
        }

        if (tag) {
            query.tags = { $in: [tag.toLowerCase()] };
        }

        if (search) {
            query.$text = { $search: search };
        }

        // Build sort options
        let sortOptions = {};
        switch (sort) {
            case 'oldest':
                sortOptions = { publishDate: 1 };
                break;
            case 'popular':
                sortOptions = { views: -1, publishDate: -1 };
                break;
            case 'latest':
            default:
                sortOptions = { publishDate: -1 };
        }

        const posts = await BlogPost.find(query)
            .populate('author', 'firstName lastName username avatar')
            .sort(sortOptions)
            .skip(skip)
            .limit(limit)
            .select('-content'); // Exclude full content for list view

        const total = await BlogPost.countDocuments(query);
        const totalPages = Math.ceil(total / limit);

        // Get popular posts for sidebar
        const popularPosts = await BlogPost.find({ status: 'published' })
            .populate('author', 'firstName lastName username')
            .sort({ views: -1 })
            .limit(5)
            .select('title slug views publishDate');

        // Get recent posts
        const recentPosts = await BlogPost.find({ status: 'published' })
            .populate('author', 'firstName lastName username')
            .sort({ publishDate: -1 })
            .limit(5)
            .select('title slug publishDate');

        // Get categories with post counts
        const categories = await BlogPost.aggregate([
            { $match: { status: 'published' } },
            { $group: { _id: '$category', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        res.json({
            success: true,
            data: {
                posts,
                pagination: {
                    current: page,
                    pages: totalPages,
                    total,
                    limit,
                    hasNext: page < totalPages,
                    hasPrev: page > 1
                },
                sidebar: {
                    popularPosts,
                    recentPosts,
                    categories
                },
                filters: {
                    category,
                    tag,
                    search,
                    sort
                }
            }
        });
    } catch (error) {
        console.error('Get posts error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error retrieving posts'
        });
    }
});

// Get single blog post by slug (public route)
router.get('/:slug', optionalAuth, async (req, res) => {
    try {
        const post = await BlogPost.findOne({ 
            slug: req.params.slug, 
            status: 'published' 
        })
        .populate('author', 'firstName lastName username avatar bio website socialLinks')
        .populate({
            path: 'comments',
            populate: {
                path: 'replies',
                model: 'Comment'
            },
            match: { isApproved: true, isSpam: false }
        });

        if (!post) {
            return res.status(404).json({
                success: false,
                error: 'Post not found'
            });
        }

        // Increment view count
        post.views += 1;
        await post.save();

        // Get related posts
        const relatedPosts = await BlogPost.find({
            _id: { $ne: post._id },
            $or: [
                { category: post.category },
                { tags: { $in: post.tags } }
            ],
            status: 'published'
        })
        .populate('author', 'firstName lastName username')
        .sort({ publishDate: -1 })
        .limit(4)
        .select('title slug excerpt featuredImage publishDate category');

        res.json({
            success: true,
            data: {
                post,
                relatedPosts
            }
        });
    } catch (error) {
        console.error('Get post error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error retrieving post'
        });
    }
});

// Create new blog post (author/admin only)
router.post('/', 
    authenticate, 
    authorize('author', 'admin'),
    uploadPostImage.single('featuredImage'),
    handleUploadError,
    blogPostValidation,
    async (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    error: 'Validation failed',
                    details: errors.array()
                });
            }

            const { title, content, category, tags, status, excerpt } = req.body;

            const postData = {
                title,
                content,
                category,
                author: req.user._id,
                status: status || 'draft'
            };

            if (excerpt) postData.excerpt = excerpt;
            if (tags) postData.tags = Array.isArray(tags) ? tags : tags.split(',').map(tag => tag.trim());
            if (req.file) postData.featuredImage = `/uploads/posts/${req.file.filename}`;
            if (status === 'published') postData.publishDate = new Date();

            const post = new BlogPost(postData);
            await post.save();

            const populatedPost = await BlogPost.findById(post._id)
                .populate('author', 'firstName lastName username');

            res.status(201).json({
                success: true,
                message: 'Post created successfully',
                data: { post: populatedPost }
            });
        } catch (error) {
            console.error('Create post error:', error);
            res.status(500).json({
                success: false,
                error: 'Server error creating post'
            });
        }
    }
);

// Update blog post (author of post or admin only)
router.put('/:id', 
    authenticate, 
    authorize('author', 'admin'),
    uploadPostImage.single('featuredImage'),
    handleUploadError,
    blogPostValidation,
    async (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    error: 'Validation failed',
                    details: errors.array()
                });
            }

            const post = await BlogPost.findById(req.params.id);

            if (!post) {
                return res.status(404).json({
                    success: false,
                    error: 'Post not found'
                });
            }

            // Check if user is the author or admin
            if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
                return res.status(403).json({
                    success: false,
                    error: 'Not authorized to edit this post'
                });
            }

            const { title, content, category, tags, status, excerpt } = req.body;

            // Update fields
            post.title = title;
            post.content = content;
            post.category = category;
            if (excerpt) post.excerpt = excerpt;
            if (tags) post.tags = Array.isArray(tags) ? tags : tags.split(',').map(tag => tag.trim());
            if (req.file) post.featuredImage = `/uploads/posts/${req.file.filename}`;

            // Handle status change
            if (status && status !== post.status) {
                post.status = status;
                if (status === 'published' && !post.publishDate) {
                    post.publishDate = new Date();
                }
            }

            await post.save();

            const populatedPost = await BlogPost.findById(post._id)
                .populate('author', 'firstName lastName username');

            res.json({
                success: true,
                message: 'Post updated successfully',
                data: { post: populatedPost }
            });
        } catch (error) {
            console.error('Update post error:', error);
            res.status(500).json({
                success: false,
                error: 'Server error updating post'
            });
        }
    }
);

// Delete blog post (author of post or admin only)
router.delete('/:id', authenticate, authorize('author', 'admin'), async (req, res) => {
    try {
        const post = await BlogPost.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                success: false,
                error: 'Post not found'
            });
        }

        // Check if user is the author or admin
        if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                error: 'Not authorized to delete this post'
            });
        }

        // Delete associated comments
        await Comment.deleteMany({ blogPost: post._id });

        // Delete the post
        await BlogPost.findByIdAndDelete(post._id);

        res.json({
            success: true,
            message: 'Post deleted successfully'
        });
    } catch (error) {
        console.error('Delete post error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error deleting post'
        });
    }
});

// Get posts by current user (author/admin only)
router.get('/user/my-posts', authenticate, authorize('author', 'admin'), async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const status = req.query.status;

        let query = { author: req.user._id };
        if (status) {
            query.status = status;
        }

        const posts = await BlogPost.find(query)
            .populate('author', 'firstName lastName username')
            .sort({ updatedAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await BlogPost.countDocuments(query);

        // Get stats
        const stats = await BlogPost.aggregate([
            { $match: { author: req.user._id } },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        const statusCounts = {
            draft: 0,
            published: 0,
            archived: 0
        };

        stats.forEach(stat => {
            statusCounts[stat._id] = stat.count;
        });

        res.json({
            success: true,
            data: {
                posts,
                pagination: {
                    current: page,
                    pages: Math.ceil(total / limit),
                    total,
                    limit
                },
                stats: statusCounts
            }
        });
    } catch (error) {
        console.error('Get user posts error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error retrieving posts'
        });
    }
});

// Like/unlike a post
router.post('/:id/like', authenticate, async (req, res) => {
    try {
        const post = await BlogPost.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                success: false,
                error: 'Post not found'
            });
        }

        // For simplicity, just increment likes (in real app, you'd track user likes)
        post.likes += 1;
        await post.save();

        res.json({
            success: true,
            data: { likes: post.likes }
        });
    } catch (error) {
        console.error('Like post error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error liking post'
        });
    }
});

module.exports = router;
