// src/api/auth/auth.controller.js
const { StatusCodes } = require('http-status-codes');
const authService = require('./auth.service');
const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');

class AuthController {
    register = asyncHandler(async (req, res) => {
        const user = await authService.registerUser(req.body);
        // We don't send the full user object back, just a confirmation
        const userData = { id: user._id, email: user.email };
        res.status(StatusCodes.CREATED).json(
            new ApiResponse(StatusCodes.CREATED, userData, 'User registered successfully')
        );
    });

    login = asyncHandler(async (req, res) => {
        const { email, password } = req.body;
        const { token, user } = await authService.loginUser(email, password);
        res.status(StatusCodes.OK).json(
            new ApiResponse(StatusCodes.OK, { token, user }, 'Login successful')
        );
    });
}

module.exports = new AuthController();