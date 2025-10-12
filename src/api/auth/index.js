// src/api/auth/index.js
const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const { registerSchema, loginSchema } = require('./auth.validation');
const validate = require('../../middlewares/validate');
const authController = require('./auth.controller');

// Rate limiter for login to prevent brute-force attacks
const loginLimiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 minutes
	max: 10, // Limit each IP to 10 login requests per window
	message: 'Too many login attempts from this IP, please try again after 15 minutes',
	standardHeaders: true,
	legacyHeaders: false,
});

// POST /api/v1/auth/register -> Register a new user
router.post('/register', validate(registerSchema), authController.register);

// POST /api/v1/auth/login -> Log in a user
router.post('/login', loginLimiter, validate(loginSchema), authController.login);

module.exports = router;