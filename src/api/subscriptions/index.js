const express = require('express');
const router = express.Router();
const { createSubscriptionSchema } = require('./subscription.validation');
const validate = require('../../middlewares/validate'); // We will create this middleware
const subscriptionController = require('./subscription.controller');
const { withDomain } = require('../customers/customer.auth');
const { createStoreOwnerMiddleware } = require('../../middlewares/storeOwner');

// Los datos de los suscriptores solo salen con el token del dueño de esa tienda.
const requireOwner = createStoreOwnerMiddleware({ domainsUrl: process.env.AUTH_DOMAINS_URL || 'https://api-domain.creceidea.pe/domains/my/domain' });

router.post('/', validate(createSubscriptionSchema), subscriptionController.createSubscription);
router.get('/:merchandId', withDomain, requireOwner, subscriptionController.getAllSubscriptionsByMerchandId);

module.exports = router;