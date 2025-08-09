const express = require('express');
const multer = require('multer');
const path = require('path');
const UserController = require('../controllers/UserController');
const AuthMiddleware = require('../middleware/auth');
const ValidationRules = require('../utils/validation');

const router = express.Router();

// Multer configuration for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        if (file.fieldname === 'avatar') {
            cb(null, 'uploads/avatars/');
        } else if (file.fieldname === 'coverPhoto') {
            cb(null, 'uploads/covers/');
        } else {
            cb(null, 'uploads/');
        }
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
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
        fileSize: 5 * 1024 * 1024 // 5MB limit
    },
    fileFilter: fileFilter
});

// Public routes (with optional authentication)
router.get('/search',
    ValidationRules.search(),
    AuthMiddleware.optionalAuthenticate,
    UserController.searchUsers
);

router.get('/:id',
    ValidationRules.mongoId(),
    AuthMiddleware.optionalAuthenticate,
    UserController.getProfile
);

router.get('/:id/friends',
    ValidationRules.mongoId(),
    ValidationRules.pagination(),
    AuthMiddleware.optionalAuthenticate,
    UserController.getFriends
);

// Protected routes (require authentication)
router.use(AuthMiddleware.authenticate);

// Profile management
router.put('/profile',
    ValidationRules.updateProfile(),
    UserController.updateProfile
);

router.post('/avatar',
    upload.single('avatar'),
    UserController.uploadAvatar
);

router.post('/cover-photo',
    upload.single('coverPhoto'),
    UserController.uploadCoverPhoto
);

// Friend suggestions
router.get('/suggestions/friends',
    UserController.getFriendSuggestions
);

// Block/Unblock users
router.post('/:id/block',
    ValidationRules.mongoId(),
    UserController.blockUser
);

router.delete('/:id/block',
    ValidationRules.mongoId(),
    UserController.unblockUser
);

router.get('/blocked/list',
    UserController.getBlockedUsers
);

// Account management
router.patch('/deactivate',
    UserController.deactivateAccount
);

router.patch('/:id/reactivate',
    ValidationRules.mongoId(),
    UserController.reactivateAccount
);

router.delete('/account',
    UserController.deleteAccount
);

module.exports = router;
