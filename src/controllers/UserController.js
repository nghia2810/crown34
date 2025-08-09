const { validationResult } = require('express-validator');
const User = require('../models/User');
const { ErrorHandler, asyncHandler, formatValidationErrors } = require('../middleware/errorHandler');

class UserController {
    // Get user profile
    static getProfile = asyncHandler(async (req, res, next) => {
        const { id } = req.params;
        
        const user = await User.findById(id);
        if (!user) {
            return next(ErrorHandler.notFound('User not found'));
        }

        // Check if user is private and if current user is friend
        let canViewProfile = true;
        
        if (user.isPrivate && req.user && req.user._id.toString() !== id) {
            const isFriend = user.friends.some(
                friendId => friendId.toString() === req.user._id.toString()
            );
            canViewProfile = isFriend;
        }

        let profileData = {
            id: user._id,
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            fullName: user.fullName,
            avatar: user.avatar,
            isPrivate: user.isPrivate,
            createdAt: user.createdAt
        };

        if (canViewProfile) {
            profileData = {
                ...profileData,
                coverPhoto: user.coverPhoto,
                bio: user.bio,
                location: user.location,
                website: user.website,
                friendCount: user.friendCount,
                followerCount: user.followerCount,
                followingCount: user.followingCount,
                lastLogin: user.lastLogin
            };

            // Add relationship status for logged-in users
            if (req.user && req.user._id.toString() !== id) {
                const isFriend = user.friends.some(
                    friendId => friendId.toString() === req.user._id.toString()
                );
                
                const hasFriendRequest = user.friendRequests.some(
                    request => request.user.toString() === req.user._id.toString()
                );
                
                const hasSentFriendRequest = req.user.sentFriendRequests.some(
                    request => request.user.toString() === id
                );

                profileData.relationship = {
                    isFriend,
                    hasFriendRequest,
                    hasSentFriendRequest
                };
            }
        }

        res.status(200).json({
            success: true,
            data: {
                user: profileData
            }
        });
    });

    // Update user profile
    static updateProfile = asyncHandler(async (req, res, next) => {
        // Check validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: formatValidationErrors(errors)
            });
        }

        const allowedFields = [
            'firstName', 'lastName', 'bio', 'dateOfBirth', 'gender', 
            'location', 'website', 'isPrivate'
        ];

        const updateData = {};
        Object.keys(req.body).forEach(key => {
            if (allowedFields.includes(key)) {
                updateData[key] = req.body[key];
            }
        });

        const user = await User.update(req.user._id, updateData);
        
        if (!user) {
            return next(ErrorHandler.notFound('User not found'));
        }

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            data: {
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    fullName: user.fullName,
                    avatar: user.avatar,
                    coverPhoto: user.coverPhoto,
                    bio: user.bio,
                    dateOfBirth: user.dateOfBirth,
                    gender: user.gender,
                    location: user.location,
                    website: user.website,
                    isPrivate: user.isPrivate
                }
            }
        });
    });

    // Upload avatar
    static uploadAvatar = asyncHandler(async (req, res, next) => {
        if (!req.file) {
            return next(ErrorHandler.badRequest('Avatar image is required'));
        }

        // In a real application, you would upload to cloud storage (e.g., Cloudinary)
        const avatarUrl = `/uploads/avatars/${req.file.filename}`;

        const user = await User.update(req.user._id, { avatar: avatarUrl });

        res.status(200).json({
            success: true,
            message: 'Avatar updated successfully',
            data: {
                avatar: user.avatar
            }
        });
    });

    // Upload cover photo
    static uploadCoverPhoto = asyncHandler(async (req, res, next) => {
        if (!req.file) {
            return next(ErrorHandler.badRequest('Cover photo is required'));
        }

        // In a real application, you would upload to cloud storage
        const coverPhotoUrl = `/uploads/covers/${req.file.filename}`;

        const user = await User.update(req.user._id, { coverPhoto: coverPhotoUrl });

        res.status(200).json({
            success: true,
            message: 'Cover photo updated successfully',
            data: {
                coverPhoto: user.coverPhoto
            }
        });
    });

    // Search users
    static searchUsers = asyncHandler(async (req, res, next) => {
        // Check validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: formatValidationErrors(errors)
            });
        }

        const { q: search = '', page = 1, limit = 10 } = req.query;
        
        const result = await User.findAll(page, limit, search);

        // Filter out sensitive information and check privacy settings
        const users = result.users.map(user => {
            let userData = {
                id: user._id,
                username: user.username,
                firstName: user.firstName,
                lastName: user.lastName,
                fullName: user.fullName,
                avatar: user.avatar,
                isPrivate: user.isPrivate
            };

            // Add relationship info if user is logged in
            if (req.user) {
                const isFriend = user.friends.some(
                    friendId => friendId.toString() === req.user._id.toString()
                );
                
                const hasSentFriendRequest = req.user.sentFriendRequests.some(
                    request => request.user.toString() === user._id.toString()
                );

                userData.relationship = {
                    isFriend,
                    hasSentFriendRequest
                };
            }

            return userData;
        });

        res.status(200).json({
            success: true,
            data: {
                users,
                pagination: {
                    currentPage: result.currentPage,
                    totalPages: result.totalPages,
                    totalUsers: result.totalUsers,
                    hasNextPage: result.hasNextPage,
                    hasPrevPage: result.hasPrevPage
                }
            }
        });
    });

    // Get user's friends
    static getFriends = asyncHandler(async (req, res, next) => {
        const { id } = req.params;
        const { page = 1, limit = 20 } = req.query;

        const user = await User.getModel().findById(id)
            .populate({
                path: 'friends',
                select: 'username firstName lastName fullName avatar isPrivate',
                options: {
                    skip: (page - 1) * limit,
                    limit: parseInt(limit)
                }
            });

        if (!user) {
            return next(ErrorHandler.notFound('User not found'));
        }

        // Check privacy
        if (user.isPrivate && req.user && req.user._id.toString() !== id) {
            const isFriend = user.friends.some(
                friend => friend._id.toString() === req.user._id.toString()
            );
            if (!isFriend) {
                return next(ErrorHandler.forbidden('This user\'s friends list is private'));
            }
        }

        const totalFriends = user.friends.length;

        res.status(200).json({
            success: true,
            data: {
                friends: user.friends,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(totalFriends / limit),
                    totalFriends,
                    hasNextPage: page < Math.ceil(totalFriends / limit),
                    hasPrevPage: page > 1
                }
            }
        });
    });

    // Get friend suggestions
    static getFriendSuggestions = asyncHandler(async (req, res, next) => {
        const { limit = 10 } = req.query;
        const currentUser = req.user;

        // Get users who are not friends and haven't been sent friend requests
        const suggestions = await User.getModel()
            .find({
                _id: { 
                    $ne: currentUser._id,
                    $nin: [
                        ...currentUser.friends,
                        ...currentUser.sentFriendRequests.map(req => req.user),
                        ...currentUser.blockedUsers
                    ]
                },
                isActive: true
            })
            .select('username firstName lastName fullName avatar')
            .limit(parseInt(limit));

        res.status(200).json({
            success: true,
            data: {
                suggestions
            }
        });
    });

    // Deactivate account
    static deactivateAccount = asyncHandler(async (req, res, next) => {
        const user = await User.update(req.user._id, { isActive: false });

        res.status(200).json({
            success: true,
            message: 'Account deactivated successfully'
        });
    });

    // Reactivate account (admin only or through special token)
    static reactivateAccount = asyncHandler(async (req, res, next) => {
        const { id } = req.params;
        
        // Only allow self-reactivation or admin
        if (req.user._id.toString() !== id && !req.user.isAdmin) {
            return next(ErrorHandler.forbidden('Cannot reactivate other users'));
        }

        const user = await User.update(id, { isActive: true });

        if (!user) {
            return next(ErrorHandler.notFound('User not found'));
        }

        res.status(200).json({
            success: true,
            message: 'Account reactivated successfully'
        });
    });

    // Block user
    static blockUser = asyncHandler(async (req, res, next) => {
        const { id } = req.params;
        
        if (req.user._id.toString() === id) {
            return next(ErrorHandler.badRequest('Cannot block yourself'));
        }

        const userToBlock = await User.findById(id);
        if (!userToBlock) {
            return next(ErrorHandler.notFound('User not found'));
        }

        const currentUser = req.user;

        // Add to blocked users if not already blocked
        if (!currentUser.blockedUsers.includes(id)) {
            currentUser.blockedUsers.push(id);
            await currentUser.save();
        }

        res.status(200).json({
            success: true,
            message: 'User blocked successfully'
        });
    });

    // Unblock user
    static unblockUser = asyncHandler(async (req, res, next) => {
        const { id } = req.params;
        
        const currentUser = req.user;

        // Remove from blocked users
        currentUser.blockedUsers = currentUser.blockedUsers.filter(
            userId => userId.toString() !== id
        );
        await currentUser.save();

        res.status(200).json({
            success: true,
            message: 'User unblocked successfully'
        });
    });

    // Get blocked users
    static getBlockedUsers = asyncHandler(async (req, res, next) => {
        const currentUser = await User.getModel().findById(req.user._id)
            .populate('blockedUsers', 'username firstName lastName fullName avatar');

        res.status(200).json({
            success: true,
            data: {
                blockedUsers: currentUser.blockedUsers
            }
        });
    });

    // Delete account
    static deleteAccount = asyncHandler(async (req, res, next) => {
        const { password } = req.body;

        if (!password) {
            return next(ErrorHandler.badRequest('Password is required to delete account'));
        }

        // Verify password
        const user = await User.findById(req.user._id, true);
        const isPasswordValid = await user.comparePassword(password);
        
        if (!isPasswordValid) {
            return next(ErrorHandler.unauthorized('Invalid password'));
        }

        // In a real application, you might want to soft delete or anonymize data
        // instead of hard delete to comply with data protection regulations
        await User.delete(req.user._id);

        res.status(200).json({
            success: true,
            message: 'Account deleted successfully'
        });
    });
}

module.exports = UserController;
