const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, 'Username is required'],
        unique: true,
        trim: true,
        minlength: [3, 'Username must be at least 3 characters long'],
        maxlength: [20, 'Username cannot exceed 20 characters']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters long'],
        select: false // Don't include password in queries by default
    },
    firstName: {
        type: String,
        required: [true, 'First name is required'],
        trim: true,
        maxlength: [30, 'First name cannot exceed 30 characters']
    },
    lastName: {
        type: String,
        required: [true, 'Last name is required'],
        trim: true,
        maxlength: [30, 'Last name cannot exceed 30 characters']
    },
    avatar: {
        type: String,
        default: null
    },
    coverPhoto: {
        type: String,
        default: null
    },
    bio: {
        type: String,
        maxlength: [500, 'Bio cannot exceed 500 characters'],
        default: ''
    },
    dateOfBirth: {
        type: Date,
        default: null
    },
    gender: {
        type: String,
        enum: ['male', 'female', 'other', 'prefer_not_to_say'],
        default: 'prefer_not_to_say'
    },
    location: {
        type: String,
        maxlength: [100, 'Location cannot exceed 100 characters'],
        default: ''
    },
    website: {
        type: String,
        maxlength: [200, 'Website URL cannot exceed 200 characters'],
        default: ''
    },
    isEmailVerified: {
        type: Boolean,
        default: false
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isPrivate: {
        type: Boolean,
        default: false
    },
    lastLogin: {
        type: Date,
        default: null
    },
    friends: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    friendRequests: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    sentFriendRequests: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    followers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    following: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    blockedUsers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    resetPasswordToken: {
        type: String,
        default: null
    },
    resetPasswordExpire: {
        type: Date,
        default: null
    },
    emailVerificationToken: {
        type: String,
        default: null
    },
    emailVerificationExpire: {
        type: Date,
        default: null
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Indexes for better performance
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });
userSchema.index({ createdAt: -1 });

// Virtual for full name
userSchema.virtual('fullName').get(function() {
    return `${this.firstName} ${this.lastName}`;
});

// Virtual for friend count
userSchema.virtual('friendCount').get(function() {
    return this.friends ? this.friends.length : 0;
});

// Virtual for follower count
userSchema.virtual('followerCount').get(function() {
    return this.followers ? this.followers.length : 0;
});

// Virtual for following count
userSchema.virtual('followingCount').get(function() {
    return this.following ? this.following.length : 0;
});

// Hash password before saving
userSchema.pre('save', async function(next) {
    // Only hash the password if it has been modified (or is new)
    if (!this.isModified('password')) return next();

    try {
        // Hash password with cost of 12
        const salt = await bcrypt.genSalt(12);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Instance method to check password
userSchema.methods.comparePassword = async function(candidatePassword) {
    try {
        return await bcrypt.compare(candidatePassword, this.password);
    } catch (error) {
        throw error;
    }
};

// Instance method to generate JWT token
userSchema.methods.generateToken = function() {
    return jwt.sign(
        { 
            id: this._id,
            email: this.email,
            username: this.username
        },
        process.env.JWT_SECRET,
        { 
            expiresIn: process.env.JWT_EXPIRE 
        }
    );
};

// Instance method to generate refresh token
userSchema.methods.generateRefreshToken = function() {
    return jwt.sign(
        { 
            id: this._id,
            type: 'refresh'
        },
        process.env.JWT_REFRESH_SECRET,
        { 
            expiresIn: process.env.JWT_REFRESH_EXPIRE 
        }
    );
};

// Instance method to generate reset password token
userSchema.methods.generateResetPasswordToken = function() {
    const resetToken = require('crypto').randomBytes(20).toString('hex');
    
    // Hash token and set to resetPasswordToken field
    this.resetPasswordToken = require('crypto')
        .createHash('sha256')
        .update(resetToken)
        .digest('hex');
    
    // Set expire
    this.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
    
    return resetToken;
};

// Instance method to generate email verification token
userSchema.methods.generateEmailVerificationToken = function() {
    const verificationToken = require('crypto').randomBytes(20).toString('hex');
    
    // Hash token and set to emailVerificationToken field
    this.emailVerificationToken = require('crypto')
        .createHash('sha256')
        .update(verificationToken)
        .digest('hex');
    
    // Set expire
    this.emailVerificationExpire = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
    
    return verificationToken;
};

// Static methods for friend operations
userSchema.statics.sendFriendRequest = async function(senderId, receiverId) {
    const sender = await this.findById(senderId);
    const receiver = await this.findById(receiverId);
    
    if (!sender || !receiver) {
        throw new Error('User not found');
    }
    
    // Check if they are already friends
    if (sender.friends.includes(receiverId)) {
        throw new Error('Already friends');
    }
    
    // Check if request already sent
    if (receiver.friendRequests.some(req => req.user.toString() === senderId.toString())) {
        throw new Error('Friend request already sent');
    }
    
    // Add to receiver's friend requests
    receiver.friendRequests.push({ user: senderId });
    
    // Add to sender's sent friend requests
    sender.sentFriendRequests.push({ user: receiverId });
    
    await Promise.all([sender.save(), receiver.save()]);
    
    return { sender, receiver };
};

userSchema.statics.acceptFriendRequest = async function(userId, requesterId) {
    const user = await this.findById(userId);
    const requester = await this.findById(requesterId);
    
    if (!user || !requester) {
        throw new Error('User not found');
    }
    
    // Remove from friend requests
    user.friendRequests = user.friendRequests.filter(
        req => req.user.toString() !== requesterId.toString()
    );
    
    // Remove from sent friend requests
    requester.sentFriendRequests = requester.sentFriendRequests.filter(
        req => req.user.toString() !== userId.toString()
    );
    
    // Add to friends list
    user.friends.push(requesterId);
    requester.friends.push(userId);
    
    await Promise.all([user.save(), requester.save()]);
    
    return { user, requester };
};

// Remove sensitive data when converting to JSON
userSchema.methods.toJSON = function() {
    const userObject = this.toObject();
    delete userObject.password;
    delete userObject.resetPasswordToken;
    delete userObject.resetPasswordExpire;
    delete userObject.emailVerificationToken;
    delete userObject.emailVerificationExpire;
    return userObject;
};

class UserModel {
    constructor() {
        this.model = mongoose.model('User', userSchema);
    }

    // Create new user
    async create(userData) {
        try {
            const user = new this.model(userData);
            await user.save();
            return user;
        } catch (error) {
            throw error;
        }
    }

    // Find user by ID
    async findById(id, includePassword = false) {
        try {
            let query = this.model.findById(id);
            if (includePassword) {
                query = query.select('+password');
            }
            return await query.exec();
        } catch (error) {
            throw error;
        }
    }

    // Find user by email
    async findByEmail(email, includePassword = false) {
        try {
            let query = this.model.findOne({ email: email.toLowerCase() });
            if (includePassword) {
                query = query.select('+password');
            }
            return await query.exec();
        } catch (error) {
            throw error;
        }
    }

    // Find user by username
    async findByUsername(username, includePassword = false) {
        try {
            let query = this.model.findOne({ username });
            if (includePassword) {
                query = query.select('+password');
            }
            return await query.exec();
        } catch (error) {
            throw error;
        }
    }

    // Update user
    async update(id, updateData) {
        try {
            return await this.model.findByIdAndUpdate(
                id,
                updateData,
                { new: true, runValidators: true }
            );
        } catch (error) {
            throw error;
        }
    }

    // Delete user
    async delete(id) {
        try {
            return await this.model.findByIdAndDelete(id);
        } catch (error) {
            throw error;
        }
    }

    // Get all users with pagination
    async findAll(page = 1, limit = 10, search = '') {
        try {
            const skip = (page - 1) * limit;
            
            let query = {};
            if (search) {
                query = {
                    $or: [
                        { firstName: { $regex: search, $options: 'i' } },
                        { lastName: { $regex: search, $options: 'i' } },
                        { username: { $regex: search, $options: 'i' } },
                        { email: { $regex: search, $options: 'i' } }
                    ]
                };
            }

            const users = await this.model
                .find(query)
                .skip(skip)
                .limit(limit)
                .sort({ createdAt: -1 })
                .exec();

            const total = await this.model.countDocuments(query);

            return {
                users,
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                totalUsers: total,
                hasNextPage: page < Math.ceil(total / limit),
                hasPrevPage: page > 1
            };
        } catch (error) {
            throw error;
        }
    }

    getModel() {
        return this.model;
    }
}

module.exports = new UserModel();
