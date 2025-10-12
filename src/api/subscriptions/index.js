// src/api/subscriptions/index.js
const express = require('express');
const router = express.Router();
const { createSubscriptionSchema } = require('./subscription.validation');
const validate = require('../../middlewares/validate'); // We will create this middleware
const subscriptionController = require('./subscription.controller');

router.post('/', validate(createSubscriptionSchema), subscriptionController.createSubscription);
router.get('/', subscriptionController.getAllSubscriptions);

module.exports = router;