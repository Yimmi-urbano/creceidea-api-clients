const subscriptionDAO = require('./subscription.dao');

class SubscriptionService {
    async createSubscription(subscriptionData) {
        return await subscriptionDAO.upsertByEmail(subscriptionData);
    }
    // Obtener todas las suscripciones por merchand_id.id
    async getAllByMerchandId(merchandId) {
        if (!merchandId) {
            throw new Error("El ID del merchant es obligatorio.");
        }

        const subscriptions = await subscriptionDAO.findByMerchandId(merchandId);

        if (!subscriptions || subscriptions.length === 0) {
            return [];
        }

        return subscriptions;
    }

}

module.exports = new SubscriptionService();
