const crypto = require('crypto');
const config = require('../../config');
const ApiError = require('../../utils/ApiError');
const Customer = require('./customer.model');

const MINUTES = 10;
const COOLDOWN_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;
const TEMPLATES = { verify: 'verify-email', reset: 'reset-password' };

const digest = (customer, purpose, code) => crypto
    .createHmac('sha256', config.customerJwt.secret)
    .update(`${customer._id}:${purpose}:${code}`)
    .digest('hex');

const ensureMail = () => {
    if (!config.mail.url || !config.mail.key || !config.customerJwt.secret) {
        throw new ApiError(503, 'El envío de correos todavía no está disponible.');
    }
};

// Genera el código, guarda su huella y pide a la API de correos que lo envíe.
async function sendCode(customer, purpose) {
    ensureMail();
    const current = await Customer.findById(customer._id).select('+otp');
    if (current.otp?.purpose === purpose && Date.now() - current.otp.sentAt < COOLDOWN_MS) {
        throw new ApiError(429, 'Acabamos de enviarte un código. Espera un minuto para pedir otro.');
    }
    const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
    const now = new Date();
    await Customer.updateOne({ _id: customer._id }, {
        otp: { purpose, email: customer.email, hash: digest(customer, purpose, code), sentAt: now, expiresAt: new Date(now.getTime() + MINUTES * 60 * 1000), attempts: 0 },
    });

    let sent = false;
    try {
        const response = await fetch(`${config.mail.url}/emails`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-service-key': config.mail.key },
            body: JSON.stringify({ to: customer.email, template: TEMPLATES[purpose], data: { code, storeName: customer.domain, minutes: MINUTES } }),
            signal: AbortSignal.timeout(20000),
        });
        sent = response.ok;
    } catch {
        sent = false;
    }
    if (!sent) {
        await Customer.updateOne({ _id: customer._id }, { $unset: { otp: 1 } });
        throw new ApiError(502, 'No pudimos enviar el correo. Inténtalo en unos minutos.');
    }
}

// Cada intento se cuenta antes de comparar y el código sirve una sola vez.
async function useCode(customer, purpose, code) {
    const found = await Customer.findOneAndUpdate(
        { _id: customer._id, 'otp.purpose': purpose, 'otp.email': customer.email, 'otp.expiresAt': { $gt: new Date() }, 'otp.attempts': { $lt: MAX_ATTEMPTS } },
        { $inc: { 'otp.attempts': 1 } },
        { new: true },
    ).select('+otp');
    const hash = found && digest(customer, purpose, code);
    if (!found || !crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(found.otp.hash))) return false;
    const spent = await Customer.updateOne({ _id: customer._id, 'otp.hash': hash }, { $unset: { otp: 1 } });
    return spent.modifiedCount === 1;
}

module.exports = { sendCode, useCode, ensureMail };
