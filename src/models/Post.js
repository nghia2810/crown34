const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Post must have an author']
    },
    content: {
        type: String,
        required: [true, 'Post content is required'],
        maxlength: [5000, 'Post content cannot exceed 5000 characters'],
        trim: true
    },
    images: [{
        url: {
            type: String,
            required: true
        },
        publicId: {
            type: String,
            required: true
        },
        alt: {
            type: String,
            default: ''
        }
    }],
    tags: [{
        type: String,
        trim: true,
        lowercase: true
    }],
    mentions: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        username: {
            type: String,
            required: true
        }
    }],
    likes: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    comments: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        content: {
            type: String,
            required: true,
            maxlength: [1000, 'Comment cannot exceed 1000 characters'],
            trim: true
        },
        likes: [{
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User'
            },
            createdAt: {
                type: Date,
                default: Date.now
            }
        }],
        replies: [{
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
                required: true
            },
            content: {
                type: String,
                required: true,
                maxlength: [1000, 'Reply cannot exceed 1000 characters'],
                trim: true
            },
            likes: [{
                user: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'User'
                },
                createdAt: {
                    type: Date,
                    default: Date.now
                }
            }],
            createdAt: {
                type: Date,
                default: Date.now
            }
        }],
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    shares: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        content: {
            type: String,
            maxlength: [500, 'Share comment cannot exceed 500 characters'],
            trim: true,
            default: ''
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    isDeleted: {
        type: Boolean,
        default: false
    },
    deletedAt: {
        type: Date,
        default: null
    },
    visibility: {
        type: String,
        enum: ['public', 'friends', 'private'],
        default: 'public'
    },
    location: {
        name: {
            type: String,
            maxlength: [100, 'Location name cannot exceed 100 characters']
        },
        coordinates: {
            type: [Number], // [longitude, latitude]
            index: '2dsphere'
        }
    },
    feeling: {
        type: String,
        maxlength: [50, 'Feeling cannot exceed 50 characters']
    },
    activity: {
        type: String,
        maxlength: [100, 'Activity cannot exceed 100 characters']
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Indexes for better performance
postSchema.index({ author: 1, createdAt: -1 });
postSchema.index({ createdAt: -1 });
postSchema.index({ tags: 1 });
postSchema.index({ 'mentions.user': 1 });
postSchema.index({ isDeleted: 1 });

// Virtual for like count
postSchema.virtual('likeCount').get(function() {
    return this.likes ? this.likes.length : 0;
});

// Virtual for comment count
postSchema.virtual('commentCount').get(function() {
    return this.comments ? this.comments.length : 0;
});

// Virtual for share count
postSchema.virtual('shareCount').get(function() {
    return this.shares ? this.shares.length : 0;
});

// Virtual to check if post is liked by specific user
postSchema.virtual('isLikedByUser').get(function() {
    // This will be set dynamically in the controller
    return this._isLikedByUser || false;
});

// Pre-save middleware to extract tags and mentions
postSchema.pre('save', function(next) {
    if (this.isModified('content')) {
        // Extract hashtags
        const tagRegex = /#([a-zA-Z0-9_]+)/g;
        const tags = [];
        let tagMatch;
        while ((tagMatch = tagRegex.exec(this.content)) !== null) {
            tags.push(tagMatch[1].toLowerCase());
        }
        this.tags = [...new Set(tags)]; // Remove duplicates

        // Extract mentions (@username)
        const mentionRegex = /@([a-zA-Z0-9_]+)/g;
        const mentions = [];
        let mentionMatch;
        while ((mentionMatch = mentionRegex.exec(this.content)) !== null) {
            mentions.push({
                username: mentionMatch[1],
                user: null // Will be populated later if needed
            });
        }
        this.mentions = mentions;
    }
    next();
});

// Soft delete - don't actually delete, just mark as deleted
postSchema.methods.softDelete = function() {
    this.isDeleted = true;
    this.deletedAt = new Date();
    return this.save();
};

// Method to like/unlike post
postSchema.methods.toggleLike = function(userId) {
    const existingLikeIndex = this.likes.findIndex(
        like => like.user.toString() === userId.toString()
    );

    if (existingLikeIndex > -1) {
        // Unlike: remove the like
        this.likes.splice(existingLikeIndex, 1);
        return { action: 'unliked', likeCount: this.likes.length };
    } else {
        // Like: add the like
        this.likes.push({ user: userId });
        return { action: 'liked', likeCount: this.likes.length };
    }
};

// Method to add comment
postSchema.methods.addComment = function(userId, content) {
    const comment = {
        user: userId,
        content: content.trim()
    };
    this.comments.push(comment);
    return this.comments[this.comments.length - 1];
};

// Method to add reply to comment
postSchema.methods.addReply = function(commentId, userId, content) {
    const comment = this.comments.id(commentId);
    if (!comment) {
        throw new Error('Comment not found');
    }
    
    const reply = {
        user: userId,
        content: content.trim()
    };
    
    comment.replies.push(reply);
    return comment.replies[comment.replies.length - 1];
};

// Method to share post
postSchema.methods.sharePost = function(userId, content = '') {
    const existingShareIndex = this.shares.findIndex(
        share => share.user.toString() === userId.toString()
    );

    if (existingShareIndex > -1) {
        throw new Error('Post already shared by this user');
    }

    const share = {
        user: userId,
        content: content.trim()
    };

    this.shares.push(share);
    return share;
};

class PostModel {
    constructor() {
        this.model = mongoose.model('Post', postSchema);
    }

    // Create new post
    async create(postData) {
        try {
            const post = new this.model(postData);
            await post.save();
            return await this.findById(post._id);
        } catch (error) {
            throw error;
        }
    }

    // Find post by ID with populated fields
    async findById(id, userId = null) {
        try {
            const post = await this.model
                .findById(id)
                .populate('author', 'username firstName lastName avatar')
                .populate('comments.user', 'username firstName lastName avatar')
                .populate('comments.replies.user', 'username firstName lastName avatar')
                .populate('likes.user', 'username firstName lastName')
                .populate('shares.user', 'username firstName lastName avatar')
                .exec();

            if (!post || post.isDeleted) {
                return null;
            }

            // If userId is provided, check if user liked the post
            if (userId) {
                post._isLikedByUser = post.likes.some(
                    like => like.user._id.toString() === userId.toString()
                );
            }

            return post;
        } catch (error) {
            throw error;
        }
    }

    // Get user feed with pagination
    async getFeed(userId, page = 1, limit = 10) {
        try {
            const skip = (page - 1) * limit;
            
            // Get user's friends for feed
            const User = require('./User').getModel();
            const user = await User.findById(userId).select('friends following');
            
            const feedUserIds = [userId];
            if (user.friends) feedUserIds.push(...user.friends);
            if (user.following) feedUserIds.push(...user.following);

            const posts = await this.model
                .find({
                    author: { $in: feedUserIds },
                    isDeleted: false,
                    $or: [
                        { visibility: 'public' },
                        { 
                            visibility: 'friends', 
                            author: { $in: [userId, ...user.friends] } 
                        },
                        { visibility: 'private', author: userId }
                    ]
                })
                .populate('author', 'username firstName lastName avatar')
                .populate('comments.user', 'username firstName lastName avatar')
                .populate('likes.user', 'username firstName lastName')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .exec();

            // Mark posts liked by current user
            posts.forEach(post => {
                post._isLikedByUser = post.likes.some(
                    like => like.user._id.toString() === userId.toString()
                );
            });

            const total = await this.model.countDocuments({
                author: { $in: feedUserIds },
                isDeleted: false,
                $or: [
                    { visibility: 'public' },
                    { 
                        visibility: 'friends', 
                        author: { $in: [userId, ...user.friends] } 
                    },
                    { visibility: 'private', author: userId }
                ]
            });

            return {
                posts,
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                totalPosts: total,
                hasNextPage: page < Math.ceil(total / limit),
                hasPrevPage: page > 1
            };
        } catch (error) {
            throw error;
        }
    }

    // Get user's posts
    async getUserPosts(userId, viewerId = null, page = 1, limit = 10) {
        try {
            const skip = (page - 1) * limit;

            let visibilityQuery = { visibility: 'public' };
            
            // If viewing own posts, show all
            if (viewerId && userId.toString() === viewerId.toString()) {
                visibilityQuery = {};
            }
            // If viewing friend's posts, show public and friends
            else if (viewerId) {
                const User = require('./User').getModel();
                const viewer = await User.findById(viewerId).select('friends');
                const isFriend = viewer.friends.includes(userId);
                
                if (isFriend) {
                    visibilityQuery = {
                        $or: [
                            { visibility: 'public' },
                            { visibility: 'friends' }
                        ]
                    };
                }
            }

            const posts = await this.model
                .find({
                    author: userId,
                    isDeleted: false,
                    ...visibilityQuery
                })
                .populate('author', 'username firstName lastName avatar')
                .populate('comments.user', 'username firstName lastName avatar')
                .populate('likes.user', 'username firstName lastName')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .exec();

            // Mark posts liked by viewer
            if (viewerId) {
                posts.forEach(post => {
                    post._isLikedByUser = post.likes.some(
                        like => like.user._id.toString() === viewerId.toString()
                    );
                });
            }

            const total = await this.model.countDocuments({
                author: userId,
                isDeleted: false,
                ...visibilityQuery
            });

            return {
                posts,
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                totalPosts: total,
                hasNextPage: page < Math.ceil(total / limit),
                hasPrevPage: page > 1
            };
        } catch (error) {
            throw error;
        }
    }

    // Search posts
    async searchPosts(query, userId = null, page = 1, limit = 10) {
        try {
            const skip = (page - 1) * limit;

            const searchQuery = {
                $or: [
                    { content: { $regex: query, $options: 'i' } },
                    { tags: { $in: [query.toLowerCase()] } }
                ],
                isDeleted: false,
                visibility: 'public' // Only search public posts for now
            };

            const posts = await this.model
                .find(searchQuery)
                .populate('author', 'username firstName lastName avatar')
                .populate('comments.user', 'username firstName lastName avatar')
                .populate('likes.user', 'username firstName lastName')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .exec();

            // Mark posts liked by user
            if (userId) {
                posts.forEach(post => {
                    post._isLikedByUser = post.likes.some(
                        like => like.user._id.toString() === userId.toString()
                    );
                });
            }

            const total = await this.model.countDocuments(searchQuery);

            return {
                posts,
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                totalPosts: total,
                hasNextPage: page < Math.ceil(total / limit),
                hasPrevPage: page > 1
            };
        } catch (error) {
            throw error;
        }
    }

    // Update post
    async update(id, updateData, userId) {
        try {
            const post = await this.model.findOne({ _id: id, author: userId, isDeleted: false });
            if (!post) {
                throw new Error('Post not found or unauthorized');
            }

            Object.assign(post, updateData);
            await post.save();

            return await this.findById(id, userId);
        } catch (error) {
            throw error;
        }
    }

    // Soft delete post
    async delete(id, userId) {
        try {
            const post = await this.model.findOne({ _id: id, author: userId, isDeleted: false });
            if (!post) {
                throw new Error('Post not found or unauthorized');
            }

            await post.softDelete();
            return true;
        } catch (error) {
            throw error;
        }
    }

    // Get trending tags
    async getTrendingTags(limit = 10) {
        try {
            const tags = await this.model.aggregate([
                { $match: { isDeleted: false, visibility: 'public' } },
                { $unwind: '$tags' },
                { $group: { _id: '$tags', count: { $sum: 1 } } },
                { $sort: { count: -1 } },
                { $limit: limit },
                { $project: { tag: '$_id', count: 1, _id: 0 } }
            ]);

            return tags;
        } catch (error) {
            throw error;
        }
    }

    getModel() {
        return this.model;
    }
}

module.exports = new PostModel();
