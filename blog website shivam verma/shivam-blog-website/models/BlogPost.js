const mongoose = require('mongoose');
const slugify = require('slugify');

const blogPostSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200
    },
    slug: {
        type: String,
        unique: true,
        lowercase: true
    },
    content: {
        type: String,
        required: true
    },
    excerpt: {
        type: String,
        maxlength: 300
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    category: {
        type: String,
        required: true,
        enum: ['Technology', 'Lifestyle', 'Travel', 'Food', 'Health', 'Business', 'Education', 'Other']
    },
    tags: [{
        type: String,
        lowercase: true
    }],
    featuredImage: {
        type: String,
        default: null
    },
    status: {
        type: String,
        enum: ['draft', 'published', 'archived'],
        default: 'draft'
    },
    views: {
        type: Number,
        default: 0
    },
    likes: {
        type: Number,
        default: 0
    },
    comments: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Comment'
    }],
    publishDate: {
        type: Date,
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Generate slug before saving
blogPostSchema.pre('save', function(next) {
    if (this.isModified('title')) {
        this.slug = slugify(this.title, { 
            lower: true, 
            strict: true,
            remove: /[*+~.()'"!:@]/g
        });
    }

    if (this.isModified('content') && !this.excerpt) {
        // Auto-generate excerpt from content
        this.excerpt = this.content.replace(/<[^>]*>/g, '').substring(0, 250) + '...';
    }

    this.updatedAt = Date.now();
    next();
});

// Index for search functionality
blogPostSchema.index({ title: 'text', content: 'text', tags: 'text' });
blogPostSchema.index({ category: 1, status: 1, publishDate: -1 });
blogPostSchema.index({ slug: 1 });

module.exports = mongoose.model('BlogPost', blogPostSchema);
