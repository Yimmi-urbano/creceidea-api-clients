const mongoose = require('mongoose');
const config = require('./index');

let domainConnection = null;

async function getDomainConnection() {
    if (!domainConnection) {
        domainConnection = await mongoose.createConnection(config.mongodb_uri_domain, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
    }
    return domainConnection;
}

module.exports = getDomainConnection;
