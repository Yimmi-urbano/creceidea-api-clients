// server.js
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const config = require('./src/config');
const connectDB = require('./src/config/database');
const mainRouter = require('./src/routes');
const errorHandler = require('./src/middlewares/errorHandler');

// Initialize Express App
const app = express();

// Connect to Database
connectDB();

// Detrás de un proxy (Plesk) los límites se cuentan por la IP real.
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY));

// Core Middlewares
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(helmet()); // Set security-related HTTP response headers
app.use(express.json({ limit: '16kb' })); // Parse JSON bodies
app.use(express.urlencoded({ extended: true, limit: '16kb' })); // Parse URL-encoded bodies

// Rate Limiter
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    standardHeaders: true,
    legacyHeaders: false,
});
app.use(limiter);

// API Routes
app.use('/api/v1', mainRouter);

// Health Check Route
app.get('/', (req, res) => {
    res.status(200).send('SaaS Multi-tenant Client API is running!');
});

// Global Error Handler Middleware
app.use(errorHandler);

// Start Server
app.listen(config.port, () => {
    console.log(`Server is running on port ${config.port}`);
});