const Joi = require('joi');

const email = Joi.string().trim().lowercase().email().max(120);
// bcrypt ignora lo que pase de 72 caracteres.
const password = Joi.string().min(8).max(72);
const short = (max) => Joi.string().trim().allow('').max(max);

const register = Joi.object({
    email: email.required().messages({ 'string.email': 'Escribe un correo válido.' }),
    password: password.required().messages({ 'string.min': 'La contraseña necesita al menos 8 caracteres.' }),
    firstName: Joi.string().trim().min(2).max(60).required().messages({ 'string.empty': 'Escribe tu nombre.' }),
    lastName: short(60),
    phone: Joi.string().trim().allow('').pattern(/^\d{6,15}$/).messages({ 'string.pattern.base': 'El celular solo lleva números.' }),
    acceptTerms: Joi.boolean().valid(true).required().messages({ 'any.only': 'Debes aceptar los términos y la política de privacidad.' }),
    marketing: Joi.boolean().default(false),
});

const login = Joi.object({ email: email.required(), password: Joi.string().max(72).required() });

const profile = Joi.object({
    firstName: Joi.string().trim().min(2).max(60),
    lastName: short(60),
    typeDoc: Joi.string().valid('DNI', 'CE', 'PAS', 'RUC'),
    numberDoc: Joi.string().trim().allow('').pattern(/^[0-9A-Za-z]{6,12}$/).messages({ 'string.pattern.base': 'Revisa el número de documento.' }),
    phone: Joi.string().trim().allow('').pattern(/^\d{6,15}$/).messages({ 'string.pattern.base': 'El celular solo lleva números.' }),
    phoneCountryIso: Joi.string().length(2).uppercase(),
    streetAddress: short(200),
    receipt: Joi.object({
        type: Joi.string().valid('boleta', 'factura').required(),
        ruc: Joi.when('type', { is: 'factura', then: Joi.string().pattern(/^\d{11}$/).required(), otherwise: short(11) })
            .messages({ 'string.pattern.base': 'El RUC tiene 11 números.' }),
        businessName: Joi.when('type', { is: 'factura', then: Joi.string().trim().min(3).max(150).required(), otherwise: short(150) })
            .messages({ 'string.empty': 'Escribe la razón social.' }),
        fiscalAddress: Joi.when('type', { is: 'factura', then: Joi.string().trim().min(5).max(200).required(), otherwise: short(200) })
            .messages({ 'string.empty': 'Escribe la dirección fiscal.' }),
    }),
    marketing: Joi.boolean(),
});

const changeEmail = Joi.object({ email: email.required(), currentPassword: Joi.string().max(72).required() });
const changePassword = Joi.object({
    currentPassword: Joi.string().max(72).required(),
    newPassword: password.required().messages({ 'string.min': 'La contraseña nueva necesita al menos 8 caracteres.' }),
});

const code = Joi.string().trim().pattern(/^\d{6}$/).required().messages({ 'string.pattern.base': 'El código tiene 6 números.', 'string.empty': 'Escribe el código.' });
const verify = Joi.object({ code });
const forgot = Joi.object({ email: email.required() });
const reset = Joi.object({
    email: email.required(),
    code,
    newPassword: password.required().messages({ 'string.min': 'La contraseña nueva necesita al menos 8 caracteres.' }),
});

module.exports = { register, login, profile, changeEmail, changePassword, verify, forgot, reset };
