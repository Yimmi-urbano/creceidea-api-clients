const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Cuenta de un comprador en una tienda: el mismo correo puede existir en tiendas distintas.
const customerSchema = new mongoose.Schema({
    domain: { type: String, required: true, lowercase: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    firstName: { type: String, default: '', trim: true },
    lastName: { type: String, default: '', trim: true },
    typeDoc: { type: String, enum: ['DNI', 'CE', 'PAS', 'RUC'], default: 'DNI' },
    numberDoc: { type: String, default: '', trim: true },
    phone: { type: String, default: '', trim: true },
    phoneCountryIso: { type: String, default: 'PE' },
    streetAddress: { type: String, default: '', trim: true },
    // Comprobante que prefiere al comprar.
    receipt: {
        type: { type: String, enum: ['boleta', 'factura'], default: 'boleta' },
        ruc: { type: String, default: '' },
        businessName: { type: String, default: '' },
        fiscalAddress: { type: String, default: '' },
    },
    // Permiso aparte para publicidad (Ley 29733): guarda cuándo se dio.
    marketing: { accepted: { type: Boolean, default: false }, at: Date },
    termsAcceptedAt: { type: Date, required: true },
    // Al cambiar la contraseña sube y las sesiones anteriores dejan de servir.
    tokenVersion: { type: Number, default: 0 },
    // Solo con el correo comprobado se muestran las compras hechas como invitado.
    emailVerifiedAt: Date,
    // Código de un solo uso: se guarda su huella, nunca el código.
    otp: {
        type: { purpose: String, email: String, hash: String, expiresAt: Date, sentAt: Date, attempts: Number },
        select: false,
    },
    lastLogin: Date,
}, { timestamps: true });

customerSchema.index({ domain: 1, email: 1 }, { unique: true });

customerSchema.pre('save', async function () {
    if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 10);
});

customerSchema.methods.matches = function (password) {
    return bcrypt.compare(password, this.password);
};

customerSchema.methods.profile = function () {
    const { _id, email, firstName, lastName, typeDoc, numberDoc, phone, phoneCountryIso, streetAddress, receipt, marketing } = this;
    return { id: String(_id), email, emailVerified: Boolean(this.emailVerifiedAt), firstName, lastName, typeDoc, numberDoc, phone, phoneCountryIso, streetAddress, receipt, marketing: Boolean(marketing?.accepted) };
};

module.exports = mongoose.model('Customer', customerSchema);
