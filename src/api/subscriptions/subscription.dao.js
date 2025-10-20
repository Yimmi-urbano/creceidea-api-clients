const Subscription = require('./subscription.model');
const getDomainModel = require('./domain.model');
const mongoose = require('mongoose');
class SubscriptionDAO {

    async upsertByEmail(subscriptionData) {
        if (subscriptionData.domain || subscriptionData.slug) {
            const Domain = await getDomainModel();
            const query = subscriptionData.domain
                ? { domain: subscriptionData.domain }
                : { domain: subscriptionData.slug };

            const domainData = await Domain.findOne(query).lean();
            if (!domainData) {
                throw new Error(`No se encontró el dominio: ${subscriptionData.domain || subscriptionData.slug}`);
            }

            subscriptionData.merchand_id = {
                id: domainData._id.toString(),
                domain: domainData.domain,
            };

            delete subscriptionData.domain;
            delete subscriptionData.slug;
        }

        const existing = await Subscription.findOne({ email: subscriptionData.email });

        const subscription = await Subscription.findOneAndUpdate(
            { email: subscriptionData.email },
            {
                $setOnInsert: subscriptionData,
                $set: { last_date: new Date() },
            },
            { new: true, upsert: true }
        );

        return { subscription, isNew: !existing };
    }

async findByMerchandId(merchandId) {
    const results = await Subscription.find({ "merchand_id.id": merchandId }).lean();
    return results;
}


}

module.exports = new SubscriptionDAO();
