const { body, param, query } = require('express-validator');

class ValidationRules {
    // User registration validation
    static register() {
        return [
            body('username')
                .isLength({ min: 3, max: 20 })
                .withMessage('Username must be between 3 and 20 characters')
                .matches(/^[a-zA-Z0-9_]+$/)
                .withMessage('Username can only contain letters, numbers, and underscores')
                .custom(value => {
                    if (value && value.toLowerCase() !== value) {
                        throw new Error('Username must be lowercase');
                    }
                    return true;
                }),

            body('email')
                .isEmail()
                .withMessage('Please provide a valid email')
                .normalizeEmail(),

            body('password')
                .isLength({ min: 6, max: 100 })
                .withMessage('Password must be between 6 and 100 characters')
                .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
                .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number'),

            body('firstName')
                .trim()
                .isLength({ min: 1, max: 30 })
                .withMessage('First name must be between 1 and 30 characters')
                .matches(/^[a-zA-ZÀ-ỹ\s]+$/)
                .withMessage('First name can only contain letters and spaces'),

            body('lastName')
                .trim()
                .isLength({ min: 1, max: 30 })
                .withMessage('Last name must be between 1 and 30 characters')
                .matches(/^[a-zA-ZÀ-ỹ\s]+$/)
                .withMessage('Last name can only contain letters and spaces')
        ];
    }

    // User login validation
    static login() {
        return [
            body('email')
                .isEmail()
                .withMessage('Please provide a valid email')
                .normalizeEmail(),

            body('password')
                .notEmpty()
                .withMessage('Password is required')
        ];
    }

    // Forgot password validation
    static forgotPassword() {
        return [
            body('email')
                .isEmail()
                .withMessage('Please provide a valid email')
                .normalizeEmail()
        ];
    }

    // Reset password validation
    static resetPassword() {
        return [
            body('token')
                .notEmpty()
                .withMessage('Reset token is required'),

            body('password')
                .isLength({ min: 6, max: 100 })
                .withMessage('Password must be between 6 and 100 characters')
                .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
                .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number')
        ];
    }

    // Change password validation
    static changePassword() {
        return [
            body('currentPassword')
                .notEmpty()
                .withMessage('Current password is required'),

            body('newPassword')
                .isLength({ min: 6, max: 100 })
                .withMessage('New password must be between 6 and 100 characters')
                .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
                .withMessage('New password must contain at least one lowercase letter, one uppercase letter, and one number')
                .custom((value, { req }) => {
                    if (value === req.body.currentPassword) {
                        throw new Error('New password must be different from current password');
                    }
                    return true;
                })
        ];
    }

    // Update profile validation
    static updateProfile() {
        return [
            body('firstName')
                .optional()
                .trim()
                .isLength({ min: 1, max: 30 })
                .withMessage('First name must be between 1 and 30 characters')
                .matches(/^[a-zA-ZÀ-ỹ\s]+$/)
                .withMessage('First name can only contain letters and spaces'),

            body('lastName')
                .optional()
                .trim()
                .isLength({ min: 1, max: 30 })
                .withMessage('Last name must be between 1 and 30 characters')
                .matches(/^[a-zA-ZÀ-ỹ\s]+$/)
                .withMessage('Last name can only contain letters and spaces'),

            body('bio')
                .optional()
                .trim()
                .isLength({ max: 500 })
                .withMessage('Bio cannot exceed 500 characters'),

            body('location')
                .optional()
                .trim()
                .isLength({ max: 100 })
                .withMessage('Location cannot exceed 100 characters'),

            body('website')
                .optional()
                .trim()
                .isLength({ max: 200 })
                .withMessage('Website URL cannot exceed 200 characters')
                .custom(value => {
                    if (value && !value.match(/^https?:\/\//)) {
                        throw new Error('Website URL must start with http:// or https://');
                    }
                    return true;
                }),

            body('dateOfBirth')
                .optional()
                .isISO8601()
                .withMessage('Date of birth must be a valid date')
                .custom(value => {
                    if (value) {
                        const birthDate = new Date(value);
                        const today = new Date();
                        const age = today.getFullYear() - birthDate.getFullYear();
                        
                        if (age < 13 || age > 120) {
                            throw new Error('Age must be between 13 and 120 years');
                        }
                    }
                    return true;
                }),

            body('gender')
                .optional()
                .isIn(['male', 'female', 'other', 'prefer_not_to_say'])
                .withMessage('Invalid gender value'),

            body('isPrivate')
                .optional()
                .isBoolean()
                .withMessage('isPrivate must be a boolean value')
        ];
    }

    // Create post validation
    static createPost() {
        return [
            body('content')
                .trim()
                .isLength({ min: 1, max: 5000 })
                .withMessage('Post content must be between 1 and 5000 characters'),

            body('visibility')
                .optional()
                .isIn(['public', 'friends', 'private'])
                .withMessage('Invalid visibility value'),

            body('feeling')
                .optional()
                .trim()
                .isLength({ max: 50 })
                .withMessage('Feeling cannot exceed 50 characters'),

            body('activity')
                .optional()
                .trim()
                .isLength({ max: 100 })
                .withMessage('Activity cannot exceed 100 characters'),

            body('location.name')
                .optional()
                .trim()
                .isLength({ max: 100 })
                .withMessage('Location name cannot exceed 100 characters'),

            body('location.coordinates')
                .optional()
                .isArray({ min: 2, max: 2 })
                .withMessage('Coordinates must be an array of 2 numbers')
                .custom(value => {
                    if (value && (!Array.isArray(value) || value.length !== 2)) {
                        throw new Error('Coordinates must be an array of [longitude, latitude]');
                    }
                    if (value && (typeof value[0] !== 'number' || typeof value[1] !== 'number')) {
                        throw new Error('Coordinates must be numbers');
                    }
                    if (value && (value[0] < -180 || value[0] > 180 || value[1] < -90 || value[1] > 90)) {
                        throw new Error('Invalid coordinates range');
                    }
                    return true;
                })
        ];
    }

    // Update post validation
    static updatePost() {
        return [
            param('id')
                .isMongoId()
                .withMessage('Invalid post ID'),

            body('content')
                .optional()
                .trim()
                .isLength({ min: 1, max: 5000 })
                .withMessage('Post content must be between 1 and 5000 characters'),

            body('visibility')
                .optional()
                .isIn(['public', 'friends', 'private'])
                .withMessage('Invalid visibility value'),

            body('feeling')
                .optional()
                .trim()
                .isLength({ max: 50 })
                .withMessage('Feeling cannot exceed 50 characters'),

            body('activity')
                .optional()
                .trim()
                .isLength({ max: 100 })
                .withMessage('Activity cannot exceed 100 characters')
        ];
    }

    // Add comment validation
    static addComment() {
        return [
            param('id')
                .isMongoId()
                .withMessage('Invalid post ID'),

            body('content')
                .trim()
                .isLength({ min: 1, max: 1000 })
                .withMessage('Comment must be between 1 and 1000 characters')
        ];
    }

    // Add reply validation
    static addReply() {
        return [
            param('id')
                .isMongoId()
                .withMessage('Invalid post ID'),

            param('commentId')
                .isMongoId()
                .withMessage('Invalid comment ID'),

            body('content')
                .trim()
                .isLength({ min: 1, max: 1000 })
                .withMessage('Reply must be between 1 and 1000 characters')
        ];
    }

    // Share post validation
    static sharePost() {
        return [
            param('id')
                .isMongoId()
                .withMessage('Invalid post ID'),

            body('content')
                .optional()
                .trim()
                .isLength({ max: 500 })
                .withMessage('Share comment cannot exceed 500 characters')
        ];
    }

    // MongoDB ID validation
    static mongoId(field = 'id') {
        return [
            param(field)
                .isMongoId()
                .withMessage(`Invalid ${field}`)
        ];
    }

    // Pagination validation
    static pagination() {
        return [
            query('page')
                .optional()
                .isInt({ min: 1 })
                .withMessage('Page must be a positive integer')
                .toInt(),

            query('limit')
                .optional()
                .isInt({ min: 1, max: 50 })
                .withMessage('Limit must be between 1 and 50')
                .toInt()
        ];
    }

    // Search validation
    static search() {
        return [
            query('q')
                .trim()
                .isLength({ min: 1, max: 100 })
                .withMessage('Search query must be between 1 and 100 characters'),

            ...this.pagination()
        ];
    }

    // Refresh token validation
    static refreshToken() {
        return [
            body('refreshToken')
                .notEmpty()
                .withMessage('Refresh token is required')
        ];
    }

    // File upload validation
    static fileUpload() {
        return [
            body('file')
                .custom((value, { req }) => {
                    if (!req.file && !req.files) {
                        throw new Error('File is required');
                    }
                    return true;
                })
        ];
    }

    // Multiple file upload validation
    static multipleFileUpload(maxFiles = 5) {
        return [
            body('files')
                .custom((value, { req }) => {
                    if (!req.files || req.files.length === 0) {
                        throw new Error('At least one file is required');
                    }
                    if (req.files.length > maxFiles) {
                        throw new Error(`Maximum ${maxFiles} files allowed`);
                    }
                    return true;
                })
        ];
    }
}

module.exports = ValidationRules;
