const express = require('express');
const BlogPost = require('../models/BlogPost');
const Comment = require('../models/Comment');
const User = require('../models/User');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Get dashboard statistics (admin only)
router.get('/dashboard', authenticate, authorize('admin'), async (req, res) => {
    try {
        // Get basic counts
        const totalPosts = await BlogPost.countDocuments();
        const publishedPosts = await BlogPost.countDocuments({ status: 'published' });
        const draftPosts = await BlogPost.countDocuments({ status: 'draft' });
        const totalComments = await Comment.countDocuments();
        const approvedComments = await Comment.countDocuments({ isApproved: true, isSpam: false });
        const pendingComments = await Comment.countDocuments({ isApproved: false, isSpam: false });
        const totalUsers = await User.countDocuments();
        const totalViews = await BlogPost.aggregate([
            { $group: { _id: null, totalViews: { $sum: '$views' } } }
        ]);

        // Recent activity
        const recentPosts = await BlogPost.find()
            .populate('author', 'firstName lastName username')
            .sort({ createdAt: -1 })
            .limit(5)
            .select('title slug status createdAt author');

        const recentComments = await Comment.find()
            .populate('blogPost', 'title slug')
            .sort({ createdAt: -1 })
            .limit(5)
            .select('content author.name blogPost createdAt isApproved');

        // Popular posts
        const popularPosts = await BlogPost.find({ status: 'published' })
            .populate('author', 'firstName lastName username')
            .sort({ views: -1 })
            .limit(5)
            .select('title slug views likes publishDate author');

        // Monthly stats (last 6 months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const monthlyStats = await BlogPost.aggregate([
            {
                $match: {
                    createdAt: { $gte: sixMonthsAgo },
                    status: 'published'
                }
            },
            {
                $group: {
                    _id: {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' }
                    },
                    posts: { $sum: 1 },
                    views: { $sum: '$views' }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } }
        ]);

        // Category distribution
        const categoryStats = await BlogPost.aggregate([
            { $match: { status: 'published' } },
            { $group: { _id: '$category', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        res.json({
            success: true,
            data: {
                overview: {
                    totalPosts,
                    publishedPosts,
                    draftPosts,
                    totalComments,
                    approvedComments,
                    pendingComments,
                    totalUsers,
                    totalViews: totalViews[0]?.totalViews || 0
                },
                recentActivity: {
                    recentPosts,
                    recentComments
                },
                popularPosts,
                monthlyStats,
                categoryStats
            }
        });
    } catch (error) {
        console.error('Dashboard stats error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error retrieving dashboard data'
        });
    }
});

// Get all posts for admin (admin only)
router.get('/posts', authenticate, authorize('admin'), async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;
        const status = req.query.status;
        const author = req.query.author;

        let query = {};
        if (status) query.status = status;
        if (author) query.author = author;

        const posts = await BlogPost.find(query)
            .populate('author', 'firstName lastName username email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .select('-content'); // Exclude content for list view

        const total = await BlogPost.countDocuments(query);

        res.json({
            success: true,
            data: {
                posts,
                pagination: {
                    current: page,
                    pages: Math.ceil(total / limit),
                    total,
                    limit
                }
            }
        });
    } catch (error) {
        console.error('Admin get posts error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error retrieving posts'
        });
    }
});

// Get all users (admin only)
router.get('/users', authenticate, authorize('admin'), async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;
        const role = req.query.role;

        let query = {};
        if (role) query.role = role;

        const users = await User.find(query)
            .select('-password')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await User.countDocuments(query);

        // Get user role stats
        const roleStats = await User.aggregate([
            { $group: { _id: '$role', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        res.json({
            success: true,
            data: {
                users,
                pagination: {
                    current: page,
                    pages: Math.ceil(total / limit),
                    total,
                    limit
                },
                roleStats
            }
        });
    } catch (error) {
        console.error('Admin get users error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error retrieving users'
        });
    }
});

// Update user role (admin only)
router.patch('/users/:id/role', authenticate, authorize('admin'), async (req, res) => {
    try {
        const { role } = req.body;

        if (!['admin', 'author', 'subscriber'].includes(role)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid role'
            });
        }

        const user = await User.findByIdAndUpdate(
            req.params.id,
            { role, updatedAt: Date.now() },
            { new: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found'
            });
        }

        res.json({
            success: true,
            message: 'User role updated successfully',
            data: { user }
        });
    } catch (error) {
        console.error('Update user role error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error updating user role'
        });
    }
});

// Toggle user active status (admin only)
router.patch('/users/:id/status', authenticate, authorize('admin'), async (req, res) => {
    try {
        const { isActive } = req.body;

        const user = await User.findByIdAndUpdate(
            req.params.id,
            { isActive: Boolean(isActive), updatedAt: Date.now() },
            { new: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found'
            });
        }

        res.json({
            success: true,
            message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
            data: { user }
        });
    } catch (error) {
        console.error('Update user status error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error updating user status'
        });
    }
});

// Delete user (admin only) - Be careful with this!
router.delete('/users/:id', authenticate, authorize('admin'), async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found'
            });
        }

        // Prevent admin from deleting themselves
        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                error: 'You cannot delete your own account'
            });
        }

        // Archive user's posts instead of deleting
        await BlogPost.updateMany(
            { author: user._id },
            { status: 'archived' }
        );

        // Delete the user
        await User.findByIdAndDelete(user._id);

        res.json({
            success: true,
            message: 'User deleted successfully'
        });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error deleting user'
        });
    }
});

// Bulk actions for posts (admin only)
router.post('/posts/bulk-action', authenticate, authorize('admin'), async (req, res) => {
    try {
        const { action, postIds } = req.body;

        if (!action || !postIds || !Array.isArray(postIds)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid request parameters'
            });
        }

        let updateData = {};
        let message = '';

        switch (action) {
            case 'publish':
                updateData = { status: 'published', publishDate: new Date() };
                message = 'Posts published successfully';
                break;
            case 'draft':
                updateData = { status: 'draft' };
                message = 'Posts moved to draft successfully';
                break;
            case 'archive':
                updateData = { status: 'archived' };
                message = 'Posts archived successfully';
                break;
            case 'delete':
                // Delete posts and their comments
                await Comment.deleteMany({ blogPost: { $in: postIds } });
                await BlogPost.deleteMany({ _id: { $in: postIds } });
                return res.json({
                    success: true,
                    message: 'Posts deleted successfully'
                });
            default:
                return res.status(400).json({
                    success: false,
                    error: 'Invalid action'
                });
        }

        await BlogPost.updateMany(
            { _id: { $in: postIds } },
            { $set: updateData }
        );

        res.json({
            success: true,
            message
        });
    } catch (error) {
        console.error('Bulk action error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error performing bulk action'
        });
    }
});

module.exports = router;
