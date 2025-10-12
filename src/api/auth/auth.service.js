// src/api/auth/auth.service.js
const { StatusCodes } = require('http-status-codes');
const jwt = require('jsonwebtoken');
const userDAO = require('./user.dao');
const ApiError = require('../../utils/ApiError');
const config = require('../../config');

class AuthService {
    async registerUser(userData) {
        const existingUser = await userDAO.findByEmail(userData.email);
        if (existingUser) {
            throw new ApiError(StatusCodes.CONFLICT, 'An account with this email already exists.');
        }
        return await userDAO.create(userData);
    }

    async loginUser(email, password) {
        const user = await userDAO.findByEmail(email);
        if (!user) {
            // Use a generic message for security
            throw new ApiError(StatusCodes.UNAUTHORIZED, 'Invalid credentials.');
        }

        const isPasswordCorrect = await user.comparePassword(password);
        if (!isPasswordCorrect) {
            throw new ApiError(StatusCodes.UNAUTHORIZED, 'Invalid credentials.');
        }
        
        // Update last login timestamp
        await userDAO.updateLastLogin(user._id);

        // Prepare JWT payload
        const payload = {
            id: user._id,
            email: user.email,
            role: user.role,
        };

        // Sign the token
        const token = jwt.sign(payload, config.jwt.secret, {
            expiresIn: config.jwt.expiresIn,
        });
        
        // Don't send the password back
        user.password = undefined;

        return { token, user };
    }
}

module.exports = new AuthService();