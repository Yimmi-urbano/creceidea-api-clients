// src/config/index.js
const dotenv = require('dotenv');
dotenv.config();

const config = {
    port: process.env.PORT || 3000,
    mongodb_uri: process.env.MONGO_URI,
    mongodb_uri_domain: process.env.MONGO_URI_DOMAIN,
    customerJwt: {
        secret: process.env.CUSTOMER_JWT_SECRET,
        expiresIn: process.env.CUSTOMER_JWT_EXPIRES_IN || '7d',
    },
    mail: {
        url: process.env.MAIL_API_URL,
        key: process.env.MAIL_SERVICE_KEY,
    },
    jwt: {
        secret: process.env.JWT_SECRET,
        expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    },
};

module.exports = config;