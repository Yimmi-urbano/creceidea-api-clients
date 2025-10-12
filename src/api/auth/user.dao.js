// src/api/auth/user.dao.js
const User = require('./user.model');

class UserDAO {
    async create(userData) {
        const user = new User(userData);
        return await user.save();
    }

    async findByEmail(email) {
        // We explicitly ask for the password to be included for login checks
        return await User.findOne({ email }).select('+password');
    }

    async findById(id) {
        return await User.findById(id);
    }

    async updateLastLogin(userId) {
        return await User.findByIdAndUpdate(userId, { lastLogin: new Date() }, { new: true });
    }
}

module.exports = new UserDAO();