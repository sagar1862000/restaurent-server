"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.corsMiddleware = void 0;
/**
 * Custom CORS middleware to ensure all necessary headers are set
 */
const corsMiddleware = (req, res, next) => {
    // Set CORS headers
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.header('Access-Control-Allow-Credentials', 'true');
    // Handle preflight OPTIONS requests
    if (req.method === 'OPTIONS') {
        return res.status(204).end();
    }
    next();
};
exports.corsMiddleware = corsMiddleware;
