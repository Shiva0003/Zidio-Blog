const express = require('express');
const { body, validationResult } = require('express-validator');
const Comment = require('../models/Comment');
const BlogPost = require('../models/BlogPost');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Validation middleware
const commentValidation = [
    body('content')
        .trim()
        .isLength({ min: 5, max: 1000 })
        .withMessage('Comment must be between 5 and 1000 characters'),
    body('author.name')
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage('Name must be between 2 and 50 characters'),
    body('author.email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email'),
    body('author.website')
        .optional()
        .isURL()
        .withMessage('Please provide a valid website URL')
];

// Get comments for a blog post
router.get('/post/:postId', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        // Get top-level comments (no parent)
        const comments = await Comment.find({
            blogPost: req.params.postId,
            parentComment: null,
            isApproved: true,
            isSpam: false
        })
        .populate({
            path: 'replies',
            match: { isApproved: true, isSpam: false },
            options: { sort: { createdAt: 1 } }
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

        const total = await Comment.countDocuments({
            blogPost: req.params.postId,
            parentComment: null,
            isApproved: true,
            isSpam: false
        });

        res.json({
            success: true,
            data: {
                comments,
                pagination: {
                    current: page,
                    pages: Math.ceil(total / limit),
                    total,
                    limit
                }
            }
        });
    } catch (error) {
        console.error('Get comments error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error retrieving comments'
        });
    }
});

// Create new comment
router.post('/', commentValidation, async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                error: 'Validation failed',
                details: errors.array()
            });
        }

        const { content, author, blogPost, parentComment } = req.body;

        // Verify blog post exists
        const post = await BlogPost.findById(blogPost);
        if (!post) {
            return res.status(404).json({
                success: false,
                error: 'Blog post not found'
            });
        }

        // If replying to another comment, verify it exists
        if (parentComment) {
            const parent = await Comment.findById(parentComment);
            if (!parent) {
                return res.status(404).json({
                    success: false,
                    error: 'Parent comment not found'
                });
            }
        }

        const comment = new Comment({
            content,
            author,
            blogPost,
            parentComment: parentComment || null,
            ipAddress: req.ip,
            userAgent: req.get('User-Agent') || 'Unknown',
            isApproved: true // Auto-approve for now (in production, you might want moderation)
        });

        await comment.save();

        // Add comment to blog post
        await BlogPost.findByIdAndUpdate(blogPost, {
            $push: { comments: comment._id }
        });

        // If it's a reply, add to parent comment
        if (parentComment) {
            await Comment.findByIdAndUpdate(parentComment, {
                $push: { replies: comment._id }
            });
        }

        res.status(201).json({
            success: true,
            message: 'Comment posted successfully',
            data: { comment }
        });
    } catch (error) {
        console.error('Create comment error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error creating comment'
        });
    }
});

// Get all comments (admin only)
router.get('/admin/all', authenticate, authorize('admin'), async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;
        const status = req.query.status; // approved, pending, spam

        let query = {};
        if (status === 'pending') {
            query.isApproved = false;
            query.isSpam = false;
        } else if (status === 'approved') {
            query.isApproved = true;
            query.isSpam = false;
        } else if (status === 'spam') {
            query.isSpam = true;
        }

        const comments = await Comment.find(query)
            .populate('blogPost', 'title slug')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Comment.countDocuments(query);

        // Get stats
        const stats = await Comment.aggregate([
            {
                $group: {
                    _id: null,
                    total: { $sum: 1 },
                    approved: { $sum: { $cond: [{ $and: ['$isApproved', { $not: '$isSpam' }] }, 1, 0] } },
                    pending: { $sum: { $cond: [{ $and: [{ $not: '$isApproved' }, { $not: '$isSpam' }] }, 1, 0] } },
                    spam: { $sum: { $cond: ['$isSpam', 1, 0] } }
                }
            }
        ]);

        res.json({
            success: true,
            data: {
                comments,
                pagination: {
                    current: page,
                    pages: Math.ceil(total / limit),
                    total,
                    limit
                },
                stats: stats[0] || { total: 0, approved: 0, pending: 0, spam: 0 }
            }
        });
    } catch (error) {
        console.error('Get admin comments error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error retrieving comments'
        });
    }
});

// Approve/disapprove comment (admin only)
router.patch('/:id/approve', authenticate, authorize('admin'), async (req, res) => {
    try {
        const { isApproved } = req.body;

        const comment = await Comment.findByIdAndUpdate(
            req.params.id,
            { isApproved: Boolean(isApproved) },
            { new: true }
        );

        if (!comment) {
            return res.status(404).json({
                success: false,
                error: 'Comment not found'
            });
        }

        res.json({
            success: true,
            message: `Comment ${isApproved ? 'approved' : 'disapproved'} successfully`,
            data: { comment }
        });
    } catch (error) {
        console.error('Approve comment error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error updating comment'
        });
    }
});

// Mark comment as spam (admin only)
router.patch('/:id/spam', authenticate, authorize('admin'), async (req, res) => {
    try {
        const { isSpam } = req.body;

        const comment = await Comment.findByIdAndUpdate(
            req.params.id,
            { isSpam: Boolean(isSpam) },
            { new: true }
        );

        if (!comment) {
            return res.status(404).json({
                success: false,
                error: 'Comment not found'
            });
        }

        res.json({
            success: true,
            message: `Comment ${isSpam ? 'marked as spam' : 'unmarked as spam'} successfully`,
            data: { comment }
        });
    } catch (error) {
        console.error('Mark spam error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error updating comment'
        });
    }
});

// Delete comment (admin only)
router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);

        if (!comment) {
            return res.status(404).json({
                success: false,
                error: 'Comment not found'
            });
        }

        // Remove from blog post
        await BlogPost.findByIdAndUpdate(comment.blogPost, {
            $pull: { comments: comment._id }
        });

        // Remove from parent comment if it's a reply
        if (comment.parentComment) {
            await Comment.findByIdAndUpdate(comment.parentComment, {
                $pull: { replies: comment._id }
            });
        }

        // Delete all replies
        await Comment.deleteMany({ parentComment: comment._id });

        // Delete the comment
        await Comment.findByIdAndDelete(comment._id);

        res.json({
            success: true,
            message: 'Comment deleted successfully'
        });
    } catch (error) {
        console.error('Delete comment error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error deleting comment'
        });
    }
});

module.exports = router;
