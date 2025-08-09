const User = require('../models/User');
const { ErrorHandler, asyncHandler } = require('../middleware/errorHandler');

class FriendController {
    // Send friend request
    static sendFriendRequest = asyncHandler(async (req, res, next) => {
        const { userId } = req.params;
        const currentUserId = req.user._id;

        if (currentUserId.toString() === userId.toString()) {
            return next(ErrorHandler.badRequest('Cannot send friend request to yourself'));
        }

        try {
            const { sender, receiver } = await User.getModel().sendFriendRequest(currentUserId, userId);

            res.status(200).json({
                success: true,
                message: 'Friend request sent successfully',
                data: {
                    recipient: {
                        id: receiver._id,
                        username: receiver.username,
                        fullName: receiver.fullName,
                        avatar: receiver.avatar
                    }
                }
            });
        } catch (error) {
            if (error.message === 'User not found') {
                return next(ErrorHandler.notFound('User not found'));
            }
            if (error.message === 'Already friends') {
                return next(ErrorHandler.conflict('You are already friends with this user'));
            }
            if (error.message === 'Friend request already sent') {
                return next(ErrorHandler.conflict('Friend request already sent to this user'));
            }
            throw error;
        }
    });

    // Accept friend request
    static acceptFriendRequest = asyncHandler(async (req, res, next) => {
        const { userId } = req.params;
        const currentUserId = req.user._id;

        try {
            const { user, requester } = await User.getModel().acceptFriendRequest(currentUserId, userId);

            res.status(200).json({
                success: true,
                message: 'Friend request accepted successfully',
                data: {
                    friend: {
                        id: requester._id,
                        username: requester.username,
                        fullName: requester.fullName,
                        avatar: requester.avatar
                    }
                }
            });
        } catch (error) {
            if (error.message === 'User not found') {
                return next(ErrorHandler.notFound('User not found'));
            }
            throw error;
        }
    });

    // Reject friend request
    static rejectFriendRequest = asyncHandler(async (req, res, next) => {
        const { userId } = req.params;
        const currentUser = req.user;

        // Find the friend request
        const requestIndex = currentUser.friendRequests.findIndex(
            request => request.user.toString() === userId.toString()
        );

        if (requestIndex === -1) {
            return next(ErrorHandler.notFound('Friend request not found'));
        }

        // Remove from current user's friend requests
        currentUser.friendRequests.splice(requestIndex, 1);

        // Remove from sender's sent friend requests
        const sender = await User.findById(userId);
        if (sender) {
            sender.sentFriendRequests = sender.sentFriendRequests.filter(
                request => request.user.toString() !== currentUser._id.toString()
            );
            await sender.save();
        }

        await currentUser.save();

        res.status(200).json({
            success: true,
            message: 'Friend request rejected successfully'
        });
    });

    // Cancel friend request
    static cancelFriendRequest = asyncHandler(async (req, res, next) => {
        const { userId } = req.params;
        const currentUser = req.user;

        // Find the sent friend request
        const requestIndex = currentUser.sentFriendRequests.findIndex(
            request => request.user.toString() === userId.toString()
        );

        if (requestIndex === -1) {
            return next(ErrorHandler.notFound('Friend request not found'));
        }

        // Remove from current user's sent friend requests
        currentUser.sentFriendRequests.splice(requestIndex, 1);

        // Remove from receiver's friend requests
        const receiver = await User.findById(userId);
        if (receiver) {
            receiver.friendRequests = receiver.friendRequests.filter(
                request => request.user.toString() !== currentUser._id.toString()
            );
            await receiver.save();
        }

        await currentUser.save();

        res.status(200).json({
            success: true,
            message: 'Friend request cancelled successfully'
        });
    });

    // Remove friend
    static removeFriend = asyncHandler(async (req, res, next) => {
        const { userId } = req.params;
        const currentUser = req.user;

        // Check if they are actually friends
        const friendIndex = currentUser.friends.findIndex(
            friendId => friendId.toString() === userId.toString()
        );

        if (friendIndex === -1) {
            return next(ErrorHandler.notFound('User is not in your friends list'));
        }

        // Remove from current user's friends list
        currentUser.friends.splice(friendIndex, 1);

        // Remove from other user's friends list
        const otherUser = await User.findById(userId);
        if (otherUser) {
            otherUser.friends = otherUser.friends.filter(
                friendId => friendId.toString() !== currentUser._id.toString()
            );
            await otherUser.save();
        }

        await currentUser.save();

        res.status(200).json({
            success: true,
            message: 'Friend removed successfully'
        });
    });

    // Get friend requests (received)
    static getFriendRequests = asyncHandler(async (req, res, next) => {
        const { page = 1, limit = 20 } = req.query;
        
        const currentUser = await User.getModel().findById(req.user._id)
            .populate({
                path: 'friendRequests.user',
                select: 'username firstName lastName fullName avatar',
                options: {
                    skip: (page - 1) * limit,
                    limit: parseInt(limit)
                }
            });

        const totalRequests = currentUser.friendRequests.length;

        res.status(200).json({
            success: true,
            data: {
                friendRequests: currentUser.friendRequests,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(totalRequests / limit),
                    totalRequests,
                    hasNextPage: page < Math.ceil(totalRequests / limit),
                    hasPrevPage: page > 1
                }
            }
        });
    });

    // Get sent friend requests
    static getSentFriendRequests = asyncHandler(async (req, res, next) => {
        const { page = 1, limit = 20 } = req.query;

        const currentUser = await User.getModel().findById(req.user._id)
            .populate({
                path: 'sentFriendRequests.user',
                select: 'username firstName lastName fullName avatar',
                options: {
                    skip: (page - 1) * limit,
                    limit: parseInt(limit)
                }
            });

        const totalSentRequests = currentUser.sentFriendRequests.length;

        res.status(200).json({
            success: true,
            data: {
                sentFriendRequests: currentUser.sentFriendRequests,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(totalSentRequests / limit),
                    totalSentRequests,
                    hasNextPage: page < Math.ceil(totalSentRequests / limit),
                    hasPrevPage: page > 1
                }
            }
        });
    });

    // Get mutual friends
    static getMutualFriends = asyncHandler(async (req, res, next) => {
        const { userId } = req.params;
        const currentUser = req.user;

        const otherUser = await User.findById(userId);
        if (!otherUser) {
            return next(ErrorHandler.notFound('User not found'));
        }

        // Find mutual friends
        const mutualFriendIds = currentUser.friends.filter(friendId =>
            otherUser.friends.some(otherFriendId => 
                friendId.toString() === otherFriendId.toString()
            )
        );

        // Populate mutual friends data
        const mutualFriends = await User.getModel()
            .find({ _id: { $in: mutualFriendIds } })
            .select('username firstName lastName fullName avatar');

        res.status(200).json({
            success: true,
            data: {
                mutualFriends,
                count: mutualFriends.length
            }
        });
    });

    // Follow user (for non-private accounts)
    static followUser = asyncHandler(async (req, res, next) => {
        const { userId } = req.params;
        const currentUser = req.user;

        if (currentUser._id.toString() === userId.toString()) {
            return next(ErrorHandler.badRequest('Cannot follow yourself'));
        }

        const userToFollow = await User.findById(userId);
        if (!userToFollow) {
            return next(ErrorHandler.notFound('User not found'));
        }

        // Check if already following
        if (currentUser.following.includes(userId)) {
            return next(ErrorHandler.conflict('Already following this user'));
        }

        // Add to following/followers lists
        currentUser.following.push(userId);
        userToFollow.followers.push(currentUser._id);

        await Promise.all([currentUser.save(), userToFollow.save()]);

        res.status(200).json({
            success: true,
            message: 'User followed successfully',
            data: {
                user: {
                    id: userToFollow._id,
                    username: userToFollow.username,
                    fullName: userToFollow.fullName,
                    avatar: userToFollow.avatar
                }
            }
        });
    });

    // Unfollow user
    static unfollowUser = asyncHandler(async (req, res, next) => {
        const { userId } = req.params;
        const currentUser = req.user;

        // Check if currently following
        const followingIndex = currentUser.following.findIndex(
            id => id.toString() === userId.toString()
        );

        if (followingIndex === -1) {
            return next(ErrorHandler.notFound('Not following this user'));
        }

        // Remove from following/followers lists
        currentUser.following.splice(followingIndex, 1);

        const userToUnfollow = await User.findById(userId);
        if (userToUnfollow) {
            userToUnfollow.followers = userToUnfollow.followers.filter(
                id => id.toString() !== currentUser._id.toString()
            );
            await userToUnfollow.save();
        }

        await currentUser.save();

        res.status(200).json({
            success: true,
            message: 'User unfollowed successfully'
        });
    });

    // Get followers
    static getFollowers = asyncHandler(async (req, res, next) => {
        const { userId } = req.params;
        const { page = 1, limit = 20 } = req.query;

        const user = await User.getModel().findById(userId)
            .populate({
                path: 'followers',
                select: 'username firstName lastName fullName avatar',
                options: {
                    skip: (page - 1) * limit,
                    limit: parseInt(limit)
                }
            });

        if (!user) {
            return next(ErrorHandler.notFound('User not found'));
        }

        const totalFollowers = user.followers.length;

        res.status(200).json({
            success: true,
            data: {
                followers: user.followers,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(totalFollowers / limit),
                    totalFollowers,
                    hasNextPage: page < Math.ceil(totalFollowers / limit),
                    hasPrevPage: page > 1
                }
            }
        });
    });

    // Get following
    static getFollowing = asyncHandler(async (req, res, next) => {
        const { userId } = req.params;
        const { page = 1, limit = 20 } = req.query;

        const user = await User.getModel().findById(userId)
            .populate({
                path: 'following',
                select: 'username firstName lastName fullName avatar',
                options: {
                    skip: (page - 1) * limit,
                    limit: parseInt(limit)
                }
            });

        if (!user) {
            return next(ErrorHandler.notFound('User not found'));
        }

        const totalFollowing = user.following.length;

        res.status(200).json({
            success: true,
            data: {
                following: user.following,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(totalFollowing / limit),
                    totalFollowing,
                    hasNextPage: page < Math.ceil(totalFollowing / limit),
                    hasPrevPage: page > 1
                }
            }
        });
    });
}

module.exports = FriendController;
