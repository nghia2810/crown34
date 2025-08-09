const express = require('express');
const AuthController = require('../controllers/AuthController');
const AuthMiddleware = require('../middleware/auth');
const ValidationRules = require('../utils/validation');

const router = express.Router();

// Public routes
router.post('/register', 
    ValidationRules.register(), 
    AuthController.register
);

router.post('/login', 
    ValidationRules.login(), 
    AuthController.login
);

router.post('/forgot-password', 
    AuthMiddleware.sensitiveOperationLimit(),
    ValidationRules.forgotPassword(), 
    AuthController.forgotPassword
);

router.post('/reset-password', 
    AuthMiddleware.sensitiveOperationLimit(),
    ValidationRules.resetPassword(), 
    AuthController.resetPassword
);

router.post('/refresh-token', 
    ValidationRules.refreshToken(),
    AuthMiddleware.verifyRefreshToken, 
    AuthController.refreshToken
);

router.get('/verify-email', 
    AuthController.verifyEmail
);

// Protected routes
router.use(AuthMiddleware.authenticate); // All routes below require authentication

router.get('/me', 
    AuthController.getMe
);

router.post('/logout', 
    AuthController.logout
);

router.post('/change-password', 
    ValidationRules.changePassword(), 
    AuthController.changePassword
);

router.post('/resend-verification', 
    AuthMiddleware.sensitiveOperationLimit(),
    AuthController.resendEmailVerification
);

module.exports = router;
