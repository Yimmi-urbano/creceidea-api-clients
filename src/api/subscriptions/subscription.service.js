const subscriptionDAO = require('./subscription.dao');

class SubscriptionService {
    async createSubscription(subscriptionData) {
        return await subscriptionDAO.upsertByEmail(subscriptionData);
    }
    async getAllSubscriptions() {
        return await subscriptionDAO.findAll();
    }
}

module.exports = new SubscriptionService();
