const { validationResult } = require('express-validator');
const Post = require('../models/Post');
const { ErrorHandler, asyncHandler, formatValidationErrors } = require('../middleware/errorHandler');

class PostController {
    // Create new post
    static createPost = asyncHandler(async (req, res, next) => {
        // Check validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: formatValidationErrors(errors)
            });
        }

        const postData = {
            author: req.user._id,
            content: req.body.content,
            visibility: req.body.visibility || 'public',
            feeling: req.body.feeling,
            activity: req.body.activity,
            location: req.body.location
        };

        // Handle image uploads
        if (req.files && req.files.length > 0) {
            postData.images = req.files.map(file => ({
                url: `/uploads/posts/${file.filename}`,
                publicId: file.filename,
                alt: file.originalname
            }));
        }

        const post = await Post.create(postData);

        res.status(201).json({
            success: true,
            message: 'Post created successfully',
            data: {
                post
            }
        });
    });

    // Get single post
    static getPost = asyncHandler(async (req, res, next) => {
        const { id } = req.params;
        const userId = req.user ? req.user._id : null;

        const post = await Post.findById(id, userId);

        if (!post) {
            return next(ErrorHandler.notFound('Post not found'));
        }

        res.status(200).json({
            success: true,
            data: {
                post
            }
        });
    });

    // Get user feed
    static getFeed = asyncHandler(async (req, res, next) => {
        const { page = 1, limit = 10 } = req.query;
        
        const result = await Post.getFeed(req.user._id, page, limit);

        res.status(200).json({
            success: true,
            data: {
                posts: result.posts,
                pagination: {
                    currentPage: result.currentPage,
                    totalPages: result.totalPages,
                    totalPosts: result.totalPosts,
                    hasNextPage: result.hasNextPage,
                    hasPrevPage: result.hasPrevPage
                }
            }
        });
    });

    // Get user's posts
    static getUserPosts = asyncHandler(async (req, res, next) => {
        const { userId } = req.params;
        const { page = 1, limit = 10 } = req.query;
        const viewerId = req.user ? req.user._id : null;

        const result = await Post.getUserPosts(userId, viewerId, page, limit);

        res.status(200).json({
            success: true,
            data: {
                posts: result.posts,
                pagination: {
                    currentPage: result.currentPage,
                    totalPages: result.totalPages,
                    totalPosts: result.totalPosts,
                    hasNextPage: result.hasNextPage,
                    hasPrevPage: result.hasPrevPage
                }
            }
        });
    });

    // Update post
    static updatePost = asyncHandler(async (req, res, next) => {
        // Check validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: formatValidationErrors(errors)
            });
        }

        const { id } = req.params;
        const allowedFields = ['content', 'visibility', 'feeling', 'activity'];
        
        const updateData = {};
        Object.keys(req.body).forEach(key => {
            if (allowedFields.includes(key)) {
                updateData[key] = req.body[key];
            }
        });

        const post = await Post.update(id, updateData, req.user._id);

        res.status(200).json({
            success: true,
            message: 'Post updated successfully',
            data: {
                post
            }
        });
    });

    // Delete post
    static deletePost = asyncHandler(async (req, res, next) => {
        const { id } = req.params;

        await Post.delete(id, req.user._id);

        res.status(200).json({
            success: true,
            message: 'Post deleted successfully'
        });
    });

    // Like/Unlike post
    static toggleLike = asyncHandler(async (req, res, next) => {
        const { id } = req.params;

        const post = await Post.getModel().findById(id);
        
        if (!post || post.isDeleted) {
            return next(ErrorHandler.notFound('Post not found'));
        }

        const result = post.toggleLike(req.user._id);
        await post.save();

        res.status(200).json({
            success: true,
            message: `Post ${result.action}`,
            data: {
                action: result.action,
                likeCount: result.likeCount,
                isLiked: result.action === 'liked'
            }
        });
    });

    // Add comment to post
    static addComment = asyncHandler(async (req, res, next) => {
        // Check validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: formatValidationErrors(errors)
            });
        }

        const { id } = req.params;
        const { content } = req.body;

        const post = await Post.getModel()
            .findById(id)
            .populate('comments.user', 'username firstName lastName avatar');

        if (!post || post.isDeleted) {
            return next(ErrorHandler.notFound('Post not found'));
        }

        const comment = post.addComment(req.user._id, content);
        await post.save();

        // Populate the new comment's user data
        await post.populate('comments.user', 'username firstName lastName avatar');
        const newComment = post.comments.id(comment._id);

        res.status(201).json({
            success: true,
            message: 'Comment added successfully',
            data: {
                comment: newComment
            }
        });
    });

    // Add reply to comment
    static addReply = asyncHandler(async (req, res, next) => {
        // Check validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: formatValidationErrors(errors)
            });
        }

        const { id, commentId } = req.params;
        const { content } = req.body;

        const post = await Post.getModel()
            .findById(id)
            .populate('comments.replies.user', 'username firstName lastName avatar');

        if (!post || post.isDeleted) {
            return next(ErrorHandler.notFound('Post not found'));
        }

        const reply = post.addReply(commentId, req.user._id, content);
        await post.save();

        // Populate the new reply's user data
        await post.populate('comments.replies.user', 'username firstName lastName avatar');
        const comment = post.comments.id(commentId);
        const newReply = comment.replies.id(reply._id);

        res.status(201).json({
            success: true,
            message: 'Reply added successfully',
            data: {
                reply: newReply
            }
        });
    });

    // Like/Unlike comment
    static toggleCommentLike = asyncHandler(async (req, res, next) => {
        const { id, commentId } = req.params;

        const post = await Post.getModel().findById(id);
        
        if (!post || post.isDeleted) {
            return next(ErrorHandler.notFound('Post not found'));
        }

        const comment = post.comments.id(commentId);
        if (!comment) {
            return next(ErrorHandler.notFound('Comment not found'));
        }

        const existingLikeIndex = comment.likes.findIndex(
            like => like.user.toString() === req.user._id.toString()
        );

        let action;
        if (existingLikeIndex > -1) {
            comment.likes.splice(existingLikeIndex, 1);
            action = 'unliked';
        } else {
            comment.likes.push({ user: req.user._id });
            action = 'liked';
        }

        await post.save();

        res.status(200).json({
            success: true,
            message: `Comment ${action}`,
            data: {
                action,
                likeCount: comment.likes.length,
                isLiked: action === 'liked'
            }
        });
    });

    // Share post
    static sharePost = asyncHandler(async (req, res, next) => {
        // Check validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: formatValidationErrors(errors)
            });
        }

        const { id } = req.params;
        const { content = '' } = req.body;

        const post = await Post.getModel().findById(id);
        
        if (!post || post.isDeleted) {
            return next(ErrorHandler.notFound('Post not found'));
        }

        // Check if post is public or user has access
        if (post.visibility === 'private' && post.author.toString() !== req.user._id.toString()) {
            return next(ErrorHandler.forbidden('Cannot share private post'));
        }

        try {
            const share = post.sharePost(req.user._id, content);
            await post.save();

            res.status(200).json({
                success: true,
                message: 'Post shared successfully',
                data: {
                    share
                }
            });
        } catch (error) {
            if (error.message === 'Post already shared by this user') {
                return next(ErrorHandler.conflict(error.message));
            }
            throw error;
        }
    });

    // Search posts
    static searchPosts = asyncHandler(async (req, res, next) => {
        // Check validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: formatValidationErrors(errors)
            });
        }

        const { q: query, page = 1, limit = 10 } = req.query;
        const userId = req.user ? req.user._id : null;

        const result = await Post.searchPosts(query, userId, page, limit);

        res.status(200).json({
            success: true,
            data: {
                posts: result.posts,
                pagination: {
                    currentPage: result.currentPage,
                    totalPages: result.totalPages,
                    totalPosts: result.totalPosts,
                    hasNextPage: result.hasNextPage,
                    hasPrevPage: result.hasPrevPage
                }
            }
        });
    });

    // Get trending hashtags
    static getTrendingTags = asyncHandler(async (req, res, next) => {
        const { limit = 10 } = req.query;

        const tags = await Post.getTrendingTags(limit);

        res.status(200).json({
            success: true,
            data: {
                tags
            }
        });
    });

    // Get posts by tag
    static getPostsByTag = asyncHandler(async (req, res, next) => {
        const { tag } = req.params;
        const { page = 1, limit = 10 } = req.query;
        const userId = req.user ? req.user._id : null;

        const result = await Post.searchPosts(`#${tag}`, userId, page, limit);

        res.status(200).json({
            success: true,
            data: {
                posts: result.posts,
                tag,
                pagination: {
                    currentPage: result.currentPage,
                    totalPages: result.totalPages,
                    totalPosts: result.totalPosts,
                    hasNextPage: result.hasNextPage,
                    hasPrevPage: result.hasPrevPage
                }
            }
        });
    });

    // Delete comment (only comment author or post author can delete)
    static deleteComment = asyncHandler(async (req, res, next) => {
        const { id, commentId } = req.params;

        const post = await Post.getModel().findById(id);
        
        if (!post || post.isDeleted) {
            return next(ErrorHandler.notFound('Post not found'));
        }

        const comment = post.comments.id(commentId);
        if (!comment) {
            return next(ErrorHandler.notFound('Comment not found'));
        }

        // Check if user can delete comment (comment author or post author)
        const canDelete = comment.user.toString() === req.user._id.toString() || 
                         post.author.toString() === req.user._id.toString();

        if (!canDelete) {
            return next(ErrorHandler.forbidden('Not authorized to delete this comment'));
        }

        comment.remove();
        await post.save();

        res.status(200).json({
            success: true,
            message: 'Comment deleted successfully'
        });
    });
}

module.exports = PostController;
