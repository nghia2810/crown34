const { validationResult } = require('express-validator');
const crypto = require('crypto');
const User = require('../models/User');
const EmailService = require('../services/EmailService');
const { ErrorHandler, asyncHandler, formatValidationErrors } = require('../middleware/errorHandler');

class AuthController {
    // Register new user
    static register = asyncHandler(async (req, res, next) => {
        // Check validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: formatValidationErrors(errors)
            });
        }

        const { username, email, password, firstName, lastName } = req.body;

        // Check if user already exists
        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            return next(ErrorHandler.conflict('User with this email already exists'));
        }

        const existingUsername = await User.findByUsername(username);
        if (existingUsername) {
            return next(ErrorHandler.conflict('Username already taken'));
        }

        // Create user
        const userData = {
            username: username.toLowerCase(),
            email: email.toLowerCase(),
            password,
            firstName: firstName.trim(),
            lastName: lastName.trim()
        };

        const user = await User.create(userData);

        // Generate email verification token
        const verificationToken = user.generateEmailVerificationToken();
        await user.save({ validateBeforeSave: false });

        // Send verification email
        try {
            const verifyURL = `${process.env.CLIENT_URL}/verify-email?token=${verificationToken}`;
            
            await EmailService.sendEmailVerification(user.email, {
                name: user.fullName,
                verifyURL
            });
        } catch (error) {
            console.error('Email sending error:', error);
            user.emailVerificationToken = undefined;
            user.emailVerificationExpire = undefined;
            await user.save({ validateBeforeSave: false });
        }

        // Generate JWT token
        const token = user.generateToken();
        const refreshToken = user.generateRefreshToken();

        // Update last login
        user.lastLogin = new Date();
        await user.save({ validateBeforeSave: false });

        res.status(201).json({
            success: true,
            message: 'User registered successfully. Please check your email to verify your account.',
            data: {
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    fullName: user.fullName,
                    avatar: user.avatar,
                    isEmailVerified: user.isEmailVerified
                },
                token,
                refreshToken
            }
        });
    });

    // Login user
    static login = asyncHandler(async (req, res, next) => {
        // Check validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: formatValidationErrors(errors)
            });
        }

        const { email, password } = req.body;

        // Check for user and include password
        const user = await User.findByEmail(email, true);
        if (!user) {
            return next(ErrorHandler.unauthorized('Invalid credentials'));
        }

        // Check if user is active
        if (!user.isActive) {
            return next(ErrorHandler.unauthorized('Your account has been deactivated'));
        }

        // Check password
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            return next(ErrorHandler.unauthorized('Invalid credentials'));
        }

        // Generate tokens
        const token = user.generateToken();
        const refreshToken = user.generateRefreshToken();

        // Update last login
        user.lastLogin = new Date();
        await user.save({ validateBeforeSave: false });

        // Remove password from output
        user.password = undefined;

        res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    fullName: user.fullName,
                    avatar: user.avatar,
                    isEmailVerified: user.isEmailVerified
                },
                token,
                refreshToken
            }
        });
    });

    // Get current logged in user
    static getMe = asyncHandler(async (req, res, next) => {
        const user = await User.findById(req.user._id);
        
        if (!user) {
            return next(ErrorHandler.notFound('User not found'));
        }

        res.status(200).json({
            success: true,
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
                    isEmailVerified: user.isEmailVerified,
                    isPrivate: user.isPrivate,
                    friendCount: user.friendCount,
                    followerCount: user.followerCount,
                    followingCount: user.followingCount,
                    lastLogin: user.lastLogin,
                    createdAt: user.createdAt
                }
            }
        });
    });

    // Refresh access token
    static refreshToken = asyncHandler(async (req, res, next) => {
        const user = req.user; // Set by verifyRefreshToken middleware

        // Generate new tokens
        const token = user.generateToken();
        const refreshToken = user.generateRefreshToken();

        res.status(200).json({
            success: true,
            message: 'Token refreshed successfully',
            data: {
                token,
                refreshToken
            }
        });
    });

    // Logout user
    static logout = asyncHandler(async (req, res, next) => {
        // In a more complex system, you might want to blacklist the token
        // For now, we'll just return success and let client remove token
        
        res.status(200).json({
            success: true,
            message: 'Logged out successfully'
        });
    });

    // Forgot password
    static forgotPassword = asyncHandler(async (req, res, next) => {
        // Check validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: formatValidationErrors(errors)
            });
        }

        const { email } = req.body;

        const user = await User.findByEmail(email);
        if (!user) {
            return next(ErrorHandler.notFound('User with this email does not exist'));
        }

        // Generate reset token
        const resetToken = user.generateResetPasswordToken();
        await user.save({ validateBeforeSave: false });

        try {
            const resetURL = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;
            
            await EmailService.sendPasswordReset(user.email, {
                name: user.fullName,
                resetURL
            });

            res.status(200).json({
                success: true,
                message: 'Password reset email sent successfully'
            });
        } catch (error) {
            console.error('Email sending error:', error);
            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;
            await user.save({ validateBeforeSave: false });

            return next(ErrorHandler.internalServerError('Email could not be sent'));
        }
    });

    // Reset password
    static resetPassword = asyncHandler(async (req, res, next) => {
        // Check validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: formatValidationErrors(errors)
            });
        }

        const { token, password } = req.body;

        // Get hashed token
        const resetPasswordToken = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        const user = await User.getModel().findOne({
            resetPasswordToken,
            resetPasswordExpire: { $gt: Date.now() }
        });

        if (!user) {
            return next(ErrorHandler.badRequest('Invalid or expired reset token'));
        }

        // Set new password
        user.password = password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save();

        // Generate new tokens
        const jwtToken = user.generateToken();
        const refreshToken = user.generateRefreshToken();

        res.status(200).json({
            success: true,
            message: 'Password reset successful',
            data: {
                token: jwtToken,
                refreshToken
            }
        });
    });

    // Verify email
    static verifyEmail = asyncHandler(async (req, res, next) => {
        const { token } = req.query;

        if (!token) {
            return next(ErrorHandler.badRequest('Verification token is required'));
        }

        // Get hashed token
        const emailVerificationToken = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        const user = await User.getModel().findOne({
            emailVerificationToken,
            emailVerificationExpire: { $gt: Date.now() }
        });

        if (!user) {
            return next(ErrorHandler.badRequest('Invalid or expired verification token'));
        }

        // Verify email
        user.isEmailVerified = true;
        user.emailVerificationToken = undefined;
        user.emailVerificationExpire = undefined;
        await user.save({ validateBeforeSave: false });

        res.status(200).json({
            success: true,
            message: 'Email verified successfully'
        });
    });

    // Resend email verification
    static resendEmailVerification = asyncHandler(async (req, res, next) => {
        const user = req.user;

        if (user.isEmailVerified) {
            return next(ErrorHandler.badRequest('Email is already verified'));
        }

        // Generate new verification token
        const verificationToken = user.generateEmailVerificationToken();
        await user.save({ validateBeforeSave: false });

        try {
            const verifyURL = `${process.env.CLIENT_URL}/verify-email?token=${verificationToken}`;
            
            await EmailService.sendEmailVerification(user.email, {
                name: user.fullName,
                verifyURL
            });

            res.status(200).json({
                success: true,
                message: 'Verification email sent successfully'
            });
        } catch (error) {
            console.error('Email sending error:', error);
            user.emailVerificationToken = undefined;
            user.emailVerificationExpire = undefined;
            await user.save({ validateBeforeSave: false });

            return next(ErrorHandler.internalServerError('Email could not be sent'));
        }
    });

    // Change password
    static changePassword = asyncHandler(async (req, res, next) => {
        // Check validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: formatValidationErrors(errors)
            });
        }

        const { currentPassword, newPassword } = req.body;

        // Get user with password
        const user = await User.findById(req.user._id, true);

        // Check current password
        const isCurrentPasswordValid = await user.comparePassword(currentPassword);
        if (!isCurrentPasswordValid) {
            return next(ErrorHandler.badRequest('Current password is incorrect'));
        }

        // Update password
        user.password = newPassword;
        await user.save();

        res.status(200).json({
            success: true,
            message: 'Password changed successfully'
        });
    });
}

module.exports = AuthController;
