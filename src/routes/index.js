// src/routes/index.js
const express = require('express');
const router = express.Router();

const subscriptionsRouter = require('../api/subscriptions');
const authRouter = require('../api/auth');

router.use('/subscriptions', subscriptionsRouter);
router.use('/auth', authRouter);
router.use('/customers', require('../api/customers'));

module.exports = router;