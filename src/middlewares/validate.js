// src/middlewares/validate.js
const Joi = require('joi');
const ApiError = require('../utils/ApiError');
const { StatusCodes } = require('http-status-codes');

const validate = (schema) => (req, res, next) => {
    const { value, error } = schema.validate(req.body);
    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(', ');
        return next(new ApiError(StatusCodes.BAD_REQUEST, errorMessage));
    }
    Object.assign(req, { body: value }); // Assign validated value
    return next();
};

module.exports = validate;