const express = require('express');
const rateLimit = require('express-rate-limit');
const Customer = require('./customer.model');
const schema = require('./customer.validation');
const { sign, withDomain, requireCustomer } = require('./customer.auth');
const { sendCode, useCode, ensureMail } = require('./customer.otp');
const { createStoreOwnerMiddleware } = require('../../middlewares/storeOwner');
const validate = require('../../middlewares/validate');
const asyncHandler = require('../../utils/asyncHandler');
const ApiError = require('../../utils/ApiError');

const router = express.Router();
const limit = (max, message) => rateLimit({ windowMs: 15 * 60 * 1000, max, standardHeaders: true, legacyHeaders: false, message: { success: false, message } });
const loginLimit = limit(10, 'Demasiados intentos. Espera 15 minutos.');
const registerLimit = limit(10, 'Demasiados registros desde esta conexión. Espera 15 minutos.');
const passwordLimit = limit(10, 'Demasiados intentos. Espera 15 minutos.');

const codeLimit = limit(30, 'Demasiados intentos. Espera 15 minutos.');

const send = (res, data, status = 200) => res.status(status).json({ success: true, data });
const taken = () => new ApiError(409, 'Ya hay una cuenta con ese correo.');

const requireOwner = createStoreOwnerMiddleware({ domainsUrl: process.env.AUTH_DOMAINS_URL || 'https://api-domain.creceidea.pe/domains/my/domain' });

router.use(withDomain);

// Cuentas de compradores de la tienda, solo para su dueño.
router.get('/store', requireOwner, asyncHandler(async (req, res) => {
    const customers = await Customer.find({ domain: req.domain }).sort({ createdAt: -1 }).limit(5000);
    send(res, { customers: customers.map((customer) => ({ ...customer.profile(), createdAt: customer.createdAt })) });
}));

router.post('/register', registerLimit, validate(schema.register), asyncHandler(async (req, res) => {
    const { acceptTerms, marketing, ...data } = req.body;
    if (await Customer.exists({ domain: req.domain, email: data.email })) throw taken();
    const now = new Date();
    const customer = await Customer.create({
        ...data,
        domain: req.domain,
        termsAcceptedAt: now,
        marketing: { accepted: marketing, ...(marketing ? { at: now } : {}) },
        lastLogin: now,
    });
    send(res, { token: sign(customer), customer: customer.profile() }, 201);
}));

router.post('/login', loginLimit, validate(schema.login), asyncHandler(async (req, res) => {
    const customer = await Customer.findOne({ domain: req.domain, email: req.body.email }).select('+password');
    // Mismo mensaje en ambos casos: no revela qué correos tienen cuenta.
    if (!customer || !(await customer.matches(req.body.password))) throw new ApiError(401, 'Correo o contraseña incorrectos.');
    customer.lastLogin = new Date();
    await customer.save();
    send(res, { token: sign(customer), customer: customer.profile() });
}));

router.post('/verify/request', codeLimit, requireCustomer, asyncHandler(async (req, res) => {
    if (!req.customer.emailVerifiedAt) await sendCode(req.customer, 'verify');
    send(res, { customer: req.customer.profile() });
}));

router.post('/verify/confirm', codeLimit, requireCustomer, validate(schema.verify), asyncHandler(async (req, res) => {
    if (!(await useCode(req.customer, 'verify', req.body.code))) throw new ApiError(400, 'El código no es correcto o venció.');
    req.customer.emailVerifiedAt = new Date();
    await req.customer.save();
    send(res, { token: sign(req.customer), customer: req.customer.profile() });
}));

router.post('/password/forgot', codeLimit, validate(schema.forgot), asyncHandler(async (req, res) => {
    ensureMail();
    const customer = await Customer.findOne({ domain: req.domain, email: req.body.email });
    // La respuesta es igual haya cuenta o no, y no espera al envío.
    if (customer) sendCode(customer, 'reset').catch((error) => console.warn(`[correo] ${error.message}`));
    send(res, { sent: true });
}));

// Quien recibe el código demuestra que el correo es suyo: recupera la cuenta y cierra las demás sesiones.
router.post('/password/reset', codeLimit, validate(schema.reset), asyncHandler(async (req, res) => {
    const customer = await Customer.findOne({ domain: req.domain, email: req.body.email }).select('+password');
    if (!customer || !(await useCode(customer, 'reset', req.body.code))) throw new ApiError(400, 'El código no es correcto o venció.');
    customer.password = req.body.newPassword;
    customer.tokenVersion += 1;
    customer.emailVerifiedAt = new Date();
    customer.lastLogin = new Date();
    await customer.save();
    send(res, { token: sign(customer), customer: customer.profile() });
}));

router.get('/me', requireCustomer, (req, res) => send(res, { customer: req.customer.profile() }));

router.put('/me', requireCustomer, validate(schema.profile), asyncHandler(async (req, res) => {
    const { marketing, ...data } = req.body;
    req.customer.set(data);
    if (marketing !== undefined && marketing !== Boolean(req.customer.marketing?.accepted)) {
        req.customer.marketing = { accepted: marketing, at: new Date() };
    }
    await req.customer.save();
    send(res, { customer: req.customer.profile() });
}));

// Cambiar el correo o la contraseña pide la contraseña actual.
const confirm = async (req) => {
    if (!(await req.customer.matches(req.body.currentPassword))) throw new ApiError(400, 'La contraseña actual no es correcta.');
};

router.put('/me/email', passwordLimit, requireCustomer, validate(schema.changeEmail), asyncHandler(async (req, res) => {
    await confirm(req);
    if (await Customer.exists({ domain: req.domain, email: req.body.email, _id: { $ne: req.customer._id } })) throw taken();
    if (req.body.email !== req.customer.email) req.customer.emailVerifiedAt = undefined;
    req.customer.email = req.body.email;
    await req.customer.save();
    send(res, { token: sign(req.customer), customer: req.customer.profile() });
}));

router.put('/me/password', passwordLimit, requireCustomer, validate(schema.changePassword), asyncHandler(async (req, res) => {
    await confirm(req);
    req.customer.password = req.body.newPassword;
    req.customer.tokenVersion += 1;
    await req.customer.save();
    send(res, { token: sign(req.customer), customer: req.customer.profile() });
}));

module.exports = router;
