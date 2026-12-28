const { StatusCodes } = require('http-status-codes');
const subscriptionService = require('./subscription.service');
const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const jwt = require('jsonwebtoken');

class SubscriptionController {
    createSubscription = asyncHandler(async (req, res) => {
        const { subscription, isNew } = await subscriptionService.createSubscription(req.body);

        const token = jwt.sign(
            { id: subscription._id, email: subscription.email, merchandId: subscription.merchand_id.id },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        const responseData = { token };
        let message = 'Subscription created successfully';

        if (!isNew) {
            message = 'Subscription updated successfully';
            responseData.isReturning = true;
        }

        res.status(StatusCodes.CREATED).json(
            new ApiResponse(
                StatusCodes.CREATED,
                responseData,
                message
            )
        );
    });

    getAllSubscriptionsByMerchandId = asyncHandler(async (req, res) => {
        const { merchandId } = req.params;

        // Solo los de la tienda ya validada, aunque pidan otro identificador.
        const subscriptions = (await subscriptionService.getAllByMerchandId(merchandId))
            .filter((item) => item.merchand_id?.domain === req.domain);

        res.status(StatusCodes.OK).json(
            new ApiResponse(
                StatusCodes.OK,
                subscriptions,
                'Suscripciones obtenidas correctamente.'
            )
        );
    });
}

module.exports = new SubscriptionController();
