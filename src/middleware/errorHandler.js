class ErrorHandler extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
        this.isOperational = true;

        Error.captureStackTrace(this, this.constructor);
    }

    static badRequest(message = 'Bad Request') {
        return new ErrorHandler(message, 400);
    }

    static unauthorized(message = 'Unauthorized') {
        return new ErrorHandler(message, 401);
    }

    static forbidden(message = 'Forbidden') {
        return new ErrorHandler(message, 403);
    }

    static notFound(message = 'Not Found') {
        return new ErrorHandler(message, 404);
    }

    static conflict(message = 'Conflict') {
        return new ErrorHandler(message, 409);
    }

    static tooManyRequests(message = 'Too Many Requests') {
        return new ErrorHandler(message, 429);
    }

    static internalServerError(message = 'Internal Server Error') {
        return new ErrorHandler(message, 500);
    }
}

// Development error response
const sendErrorDev = (err, res) => {
    res.status(err.statusCode).json({
        success: false,
        error: err,
        message: err.message,
        stack: err.stack
    });
};

// Production error response
const sendErrorProd = (err, res) => {
    // Operational, trusted error: send message to client
    if (err.isOperational) {
        res.status(err.statusCode).json({
            success: false,
            message: err.message
        });
    } else {
        // Programming or other unknown error: don't leak error details
        console.error('ERROR 💥', err);

        res.status(500).json({
            success: false,
            message: 'Something went wrong!'
        });
    }
};

// Handle MongoDB CastError
const handleCastErrorDB = err => {
    const message = `Invalid ${err.path}: ${err.value}`;
    return new ErrorHandler(message, 400);
};

// Handle MongoDB Duplicate Key Error
const handleDuplicateFieldsDB = err => {
    const value = err.errmsg ? err.errmsg.match(/(["'])(\\?.)*?\1/)[0] : 'unknown';
    const message = `Duplicate field value: ${value}. Please use another value!`;
    return new ErrorHandler(message, 400);
};

// Handle MongoDB Validation Error
const handleValidationErrorDB = err => {
    const errors = Object.values(err.errors).map(el => el.message);
    const message = `Invalid input data. ${errors.join('. ')}`;
    return new ErrorHandler(message, 400);
};

// Handle JWT Error
const handleJWTError = () =>
    new ErrorHandler('Invalid token. Please log in again!', 401);

// Handle JWT Expired Error
const handleJWTExpiredError = () =>
    new ErrorHandler('Your token has expired! Please log in again.', 401);

// Handle Mongoose Validation Error
const handleMongooseValidationError = err => {
    const errors = Object.values(err.errors).map(val => val.message);
    const message = `Invalid input data: ${errors.join(', ')}`;
    return new ErrorHandler(message, 400);
};

// Handle Multer Error
const handleMulterError = err => {
    if (err.code === 'LIMIT_FILE_SIZE') {
        return new ErrorHandler('File size too large', 400);
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
        return new ErrorHandler('Too many files', 400);
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
        return new ErrorHandler('Unexpected file field', 400);
    }
    return new ErrorHandler(err.message, 400);
};

// Not Found Middleware
const notFound = (req, res, next) => {
    const error = new ErrorHandler(`Not Found - ${req.originalUrl}`, 404);
    next(error);
};

// Global Error Handler
const errorHandler = (err, req, res, next) => {
    let error = { ...err };
    error.message = err.message;

    // Log error
    console.log(err);

    // Mongoose bad ObjectId
    if (err.name === 'CastError') {
        error = handleCastErrorDB(error);
    }

    // Mongoose duplicate key
    if (err.code === 11000) {
        error = handleDuplicateFieldsDB(error);
    }

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        error = handleValidationErrorDB(error);
    }

    // JWT error
    if (err.name === 'JsonWebTokenError') {
        error = handleJWTError();
    }

    // JWT expired error
    if (err.name === 'TokenExpiredError') {
        error = handleJWTExpiredError();
    }

    // Multer error
    if (err.name === 'MulterError') {
        error = handleMulterError(err);
    }

    // Set status code
    error.statusCode = error.statusCode || 500;

    if (process.env.NODE_ENV === 'development') {
        sendErrorDev(error, res);
    } else {
        sendErrorProd(error, res);
    }
};

// Async error handler wrapper
const asyncHandler = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};

// Validation error formatter
const formatValidationErrors = (errors) => {
    return errors.array().map(error => ({
        field: error.param,
        message: error.msg,
        value: error.value
    }));
};

module.exports = {
    ErrorHandler,
    notFound,
    errorHandler,
    asyncHandler,
    formatValidationErrors
};
