// src/api/auth/auth.validation.js
const Joi = require('joi');

const registerSchema = Joi.object({
    email: Joi.string().email().required(),
    username: Joi.string().alphanum().min(3).max(30).required(),
    phone: Joi.string().min(7).max(15).required(),
    password: Joi.string().min(8).required().messages({
        'string.min': 'Password must be at least 8 characters long.',
    }),
});

const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
});

module.exports = { registerSchema, loginSchema };