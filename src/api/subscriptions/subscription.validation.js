const Joi = require('joi');

const createSubscriptionSchema = Joi.object({
    email: Joi.string().email().required(),
    name: Joi.string().max(115).required(),
    terms_conditions: Joi.boolean().required(),
    domain: Joi.string().max(115).required(),
    merchand_id: Joi.object().optional(),
    source: Joi.string().valid('website', 'social_media', 'event', 'chatbot', 'other').required(),
});

module.exports = { createSubscriptionSchema };