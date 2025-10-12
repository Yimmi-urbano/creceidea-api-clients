const Subscription = require('./subscription.model');

class SubscriptionDAO {
    async upsertByEmail(subscriptionData) {

        const existing = await Subscription.findOne({ email: subscriptionData.email });

        const subscription = await Subscription.findOneAndUpdate(
            { email: subscriptionData.email },
            {
                $setOnInsert: subscriptionData,
                $set: { last_date: new Date() }
            },
            { new: true, upsert: true }
        );

        return { subscription, isNew: !existing };
    }

    async findAll() {
        return await Subscription.find({});
    }
}

module.exports = new SubscriptionDAO();
