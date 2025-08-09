const jwt = require('jsonwebtoken');
const User = require('../models/User');

class AuthMiddleware {
    // Verify JWT token
    static async authenticate(req, res, next) {
        try {
            let token;

            // Check for token in header
            if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
                token = req.headers.authorization.split(' ')[1];
            }

            // Check for token in cookies
            if (!token && req.cookies && req.cookies.token) {
                token = req.cookies.token;
            }

            if (!token) {
                return res.status(401).json({
                    success: false,
                    message: 'Access token is required'
                });
            }

            try {
                // Verify token
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                
                // Get user from the token
                const user = await User.findById(decoded.id);
                
                if (!user) {
                    return res.status(401).json({
                        success: false,
                        message: 'User not found'
                    });
                }

                if (!user.isActive) {
                    return res.status(401).json({
                        success: false,
                        message: 'User account is deactivated'
                    });
                }

                // Add user to request
                req.user = user;
                next();

            } catch (error) {
                if (error.name === 'JsonWebTokenError') {
                    return res.status(401).json({
                        success: false,
                        message: 'Invalid token'
                    });
                }

                if (error.name === 'TokenExpiredError') {
                    return res.status(401).json({
                        success: false,
                        message: 'Token expired'
                    });
                }

                throw error;
            }

        } catch (error) {
            console.error('Auth middleware error:', error);
            return res.status(500).json({
                success: false,
                message: 'Authentication error'
            });
        }
    }

    // Optional authentication - doesn't fail if no token
    static async optionalAuthenticate(req, res, next) {
        try {
            let token;

            // Check for token in header
            if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
                token = req.headers.authorization.split(' ')[1];
            }

            // Check for token in cookies
            if (!token && req.cookies && req.cookies.token) {
                token = req.cookies.token;
            }

            if (token) {
                try {
                    // Verify token
                    const decoded = jwt.verify(token, process.env.JWT_SECRET);
                    
                    // Get user from the token
                    const user = await User.findById(decoded.id);
                    
                    if (user && user.isActive) {
                        req.user = user;
                    }
                } catch (error) {
                    // Ignore token errors for optional auth
                    console.log('Optional auth token error:', error.message);
                }
            }

            next();
        } catch (error) {
            console.error('Optional auth middleware error:', error);
            next();
        }
    }

    // Check if user is admin
    static checkAdmin(req, res, next) {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }

        if (!req.user.isAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Admin access required'
            });
        }

        next();
    }

    // Check if user owns resource or is admin
    static checkOwnership(resourceUserIdField = 'userId') {
        return (req, res, next) => {
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: 'Authentication required'
                });
            }

            const resourceUserId = req.params[resourceUserIdField] || req.body[resourceUserIdField];
            
            if (req.user._id.toString() !== resourceUserId.toString() && !req.user.isAdmin) {
                return res.status(403).json({
                    success: false,
                    message: 'Access denied. You can only access your own resources.'
                });
            }

            next();
        };
    }

    // Verify refresh token
    static async verifyRefreshToken(req, res, next) {
        try {
            const { refreshToken } = req.body;

            if (!refreshToken) {
                return res.status(400).json({
                    success: false,
                    message: 'Refresh token is required'
                });
            }

            try {
                const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
                
                if (decoded.type !== 'refresh') {
                    return res.status(401).json({
                        success: false,
                        message: 'Invalid refresh token type'
                    });
                }

                const user = await User.findById(decoded.id);
                
                if (!user) {
                    return res.status(401).json({
                        success: false,
                        message: 'User not found'
                    });
                }

                if (!user.isActive) {
                    return res.status(401).json({
                        success: false,
                        message: 'User account is deactivated'
                    });
                }

                req.user = user;
                next();

            } catch (error) {
                if (error.name === 'JsonWebTokenError') {
                    return res.status(401).json({
                        success: false,
                        message: 'Invalid refresh token'
                    });
                }

                if (error.name === 'TokenExpiredError') {
                    return res.status(401).json({
                        success: false,
                        message: 'Refresh token expired'
                    });
                }

                throw error;
            }

        } catch (error) {
            console.error('Refresh token verification error:', error);
            return res.status(500).json({
                success: false,
                message: 'Token verification error'
            });
        }
    }

    // Rate limiting for sensitive operations
    static sensitiveOperationLimit() {
        const rateLimit = require('express-rate-limit');
        
        return rateLimit({
            windowMs: 15 * 60 * 1000, // 15 minutes
            max: 5, // limit each IP to 5 requests per windowMs
            message: {
                success: false,
                message: 'Too many attempts, please try again later.'
            },
            standardHeaders: true,
            legacyHeaders: false,
        });
    }

    // Check if email is verified
    static requireEmailVerification(req, res, next) {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }

        if (!req.user.isEmailVerified) {
            return res.status(403).json({
                success: false,
                message: 'Email verification required',
                code: 'EMAIL_NOT_VERIFIED'
            });
        }

        next();
    }

    // Check if user is not blocked
    static checkUserStatus(req, res, next) {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }

        if (!req.user.isActive) {
            return res.status(403).json({
                success: false,
                message: 'Your account has been deactivated'
            });
        }

        next();
    }
}

module.exports = AuthMiddleware;
