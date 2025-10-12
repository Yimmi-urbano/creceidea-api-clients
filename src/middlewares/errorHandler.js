// src/middlewares/errorHandler.js
const { StatusCodes } = require('http-status-codes');

const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR;
    let message = err.message || 'Internal Server Error';

    // Handle Mongoose duplicate key error
    if (err.code === 11000) {
        statusCode = StatusCodes.CONFLICT;
        const field = Object.keys(err.keyValue)[0];
        message = `Duplicate field value entered for: ${field}. Please use another value.`;
    }

    res.status(statusCode).json({
        success: false,
        message,
        // stack: process.env.NODE_ENV === 'development' ? err.stack : {}, // Optional: show stack in dev
    });
};

module.exports = errorHandler;