const express = require('express');
const FriendController = require('../controllers/FriendController');
const AuthMiddleware = require('../middleware/auth');
const ValidationRules = require('../utils/validation');

const router = express.Router();

// All friend routes require authentication
router.use(AuthMiddleware.authenticate);

// Friend requests
router.get('/requests',
    ValidationRules.pagination(),
    FriendController.getFriendRequests
);

router.get('/requests/sent',
    ValidationRules.pagination(),
    FriendController.getSentFriendRequests
);

router.post('/request/:userId',
    ValidationRules.mongoId('userId'),
    FriendController.sendFriendRequest
);

router.post('/accept/:userId',
    ValidationRules.mongoId('userId'),
    FriendController.acceptFriendRequest
);

router.post('/reject/:userId',
    ValidationRules.mongoId('userId'),
    FriendController.rejectFriendRequest
);

router.delete('/request/:userId',
    ValidationRules.mongoId('userId'),
    FriendController.cancelFriendRequest
);

// Friend management
router.delete('/:userId',
    ValidationRules.mongoId('userId'),
    FriendController.removeFriend
);

router.get('/mutual/:userId',
    ValidationRules.mongoId('userId'),
    FriendController.getMutualFriends
);

// Follow/Unfollow system
router.post('/follow/:userId',
    ValidationRules.mongoId('userId'),
    FriendController.followUser
);

router.delete('/follow/:userId',
    ValidationRules.mongoId('userId'),
    FriendController.unfollowUser
);

// Get followers/following with optional authentication for viewing others
router.get('/:userId/followers',
    ValidationRules.mongoId('userId'),
    ValidationRules.pagination(),
    FriendController.getFollowers
);

router.get('/:userId/following',
    ValidationRules.mongoId('userId'),
    ValidationRules.pagination(),
    FriendController.getFollowing
);

module.exports = router;
