const jwt = require('jsonwebtoken');
const config = require('../../config');
const ApiError = require('../../utils/ApiError');
const Customer = require('./customer.model');

// El secreto se comparte con la API de pedidos; no es el de las cuentas del panel.
const secret = () => {
    if (!config.customerJwt.secret) throw new ApiError(500, 'Falta configurar CUSTOMER_JWT_SECRET.');
    return config.customerJwt.secret;
};

const sign = (customer) => jwt.sign(
    {
        sub: String(customer._id), domain: customer.domain, version: customer.tokenVersion, kind: 'customer',
        // La API de pedidos usa este correo para mostrar las compras hechas como invitado.
        ...(customer.emailVerifiedAt ? { verifiedEmail: customer.email } : {}),
    },
    secret(),
    { algorithm: 'HS256', expiresIn: config.customerJwt.expiresIn },
);

// La tienda llega en el encabezado "domain".
const withDomain = (req, res, next) => {
    const domain = String(req.headers.domain || '').trim().toLowerCase();
    if (!/^[a-z0-9.-]{3,120}$/.test(domain)) return next(new ApiError(400, 'Falta el dominio de la tienda.'));
    req.domain = domain;
    return next();
};

const requireCustomer = async (req, res, next) => {
    try {
        const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
        let data;
        try {
            data = jwt.verify(token, secret(), { algorithms: ['HS256'] });
        } catch (error) {
            if (error instanceof ApiError) throw error;
            throw new ApiError(401, 'Tu sesión venció. Inicia sesión otra vez.');
        }
        const customer = data.kind === 'customer' && data.domain === req.domain
            ? await Customer.findOne({ _id: data.sub, domain: req.domain }).select('+password')
            : null;
        if (!customer || customer.tokenVersion !== data.version) throw new ApiError(401, 'Tu sesión venció. Inicia sesión otra vez.');
        req.customer = customer;
        return next();
    } catch (error) {
        return next(error);
    }
};

module.exports = { sign, withDomain, requireCustomer };
