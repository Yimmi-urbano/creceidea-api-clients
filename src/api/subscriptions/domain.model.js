const mongoose = require('mongoose');
const getDomainConnection = require('../../config/domain.db');

const domainSchema = new mongoose.Schema({
    domain: { type: String, required: true, unique: true },
    owner_company: { type: String },
    type_domain: { type: String, required: true },
    userID: { type: String },
});

async function getDomainModel() {
    const connection = await getDomainConnection();
    return connection.model('Domains', domainSchema, 'domains');
}

module.exports = getDomainModel;
