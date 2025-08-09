const express = require('express');
const multer = require('multer');
const path = require('path');
const PostController = require('../controllers/PostController');
const AuthMiddleware = require('../middleware/auth');
const ValidationRules = require('../utils/validation');

const router = express.Router();

// Multer configuration for post images
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/posts/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'post-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed!'), false);
    }
};

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit per file
        files: 5 // Maximum 5 files
    },
    fileFilter: fileFilter
});

// Public routes (with optional authentication)
router.get('/search',
    ValidationRules.search(),
    AuthMiddleware.optionalAuthenticate,
    PostController.searchPosts
);

router.get('/trending/tags',
    AuthMiddleware.optionalAuthenticate,
    PostController.getTrendingTags
);

router.get('/tag/:tag',
    ValidationRules.pagination(),
    AuthMiddleware.optionalAuthenticate,
    PostController.getPostsByTag
);

router.get('/:id',
    ValidationRules.mongoId(),
    AuthMiddleware.optionalAuthenticate,
    PostController.getPost
);

router.get('/user/:userId',
    ValidationRules.mongoId('userId'),
    ValidationRules.pagination(),
    AuthMiddleware.optionalAuthenticate,
    PostController.getUserPosts
);

// Protected routes (require authentication)
router.use(AuthMiddleware.authenticate);

// Post CRUD operations
router.post('/',
    upload.array('images', 5),
    ValidationRules.createPost(),
    PostController.createPost
);

router.get('/',
    ValidationRules.pagination(),
    PostController.getFeed
);

router.put('/:id',
    ValidationRules.updatePost(),
    PostController.updatePost
);

router.delete('/:id',
    ValidationRules.mongoId(),
    PostController.deletePost
);

// Post interactions
router.post('/:id/like',
    ValidationRules.mongoId(),
    PostController.toggleLike
);

router.delete('/:id/like',
    ValidationRules.mongoId(),
    PostController.toggleLike
);

router.post('/:id/share',
    ValidationRules.sharePost(),
    PostController.sharePost
);

// Comments
router.post('/:id/comments',
    ValidationRules.addComment(),
    PostController.addComment
);

router.delete('/:id/comments/:commentId',
    ValidationRules.mongoId(),
    ValidationRules.mongoId('commentId'),
    PostController.deleteComment
);

router.post('/:id/comments/:commentId/like',
    ValidationRules.mongoId(),
    ValidationRules.mongoId('commentId'),
    PostController.toggleCommentLike
);

router.delete('/:id/comments/:commentId/like',
    ValidationRules.mongoId(),
    ValidationRules.mongoId('commentId'),
    PostController.toggleCommentLike
);

// Replies
router.post('/:id/comments/:commentId/replies',
    ValidationRules.addReply(),
    PostController.addReply
);

module.exports = router;
