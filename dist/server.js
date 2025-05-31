"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = exports.io = void 0;
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
const cors_1 = __importDefault(require("cors"));
const { Server } = require('socket.io');
const socketHandler = require('./src/utils/socketHandler');
const http = require('http');
const userRoutes_1 = __importDefault(require("./src/routes/userRoutes"));
const categoryRoutes_1 = __importDefault(require("./src/routes/categoryRoutes"));
const itemRoutes_1 = __importDefault(require("./src/routes/itemRoutes"));
const menuRoutes_1 = __importDefault(require("./src/routes/menuRoutes"));
const tableRoutes_1 = __importDefault(require("./src/routes/tableRoutes"));
const cartRoutes_1 = __importDefault(require("./src/routes/cartRoutes"));
const orderRoutes_1 = __importDefault(require("./src/routes/orderRoutes"));
const client_1 = require(".prisma/client");
const corsMiddleware_1 = require("./src/middleware/corsMiddleware");
const db_1 = __importDefault(require("./src/utils/db"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const server = http.createServer(app);
exports.io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST', 'DELETE', 'PUT']
    }
});
app.get("/test-db", async (_req, res) => {
    try {
        const result = await db_1.default.query('SELECT NOW()');
        res.json({
            success: true,
            message: "Database connection successful",
            timestamp: result.rows[0].now
        });
    }
    catch (error) {
        console.error('Database connection error details:', {
            message: error instanceof Error ? error.message : 'Unknown error',
            stack: error instanceof Error ? error.stack : undefined,
            code: error.code,
            errno: error.errno,
            syscall: error.syscall,
            hostname: error.hostname
        });
        res.status(500).json({
            success: false,
            message: "Database connection failed",
            error: error instanceof Error ? error.message : 'Unknown error',
            details: {
                code: error.code,
                errno: error.errno,
                syscall: error.syscall,
                hostname: error.hostname
            }
        });
    }
});
socketHandler(exports.io);
// Apply standard CORS middleware
app.use((0, cors_1.default)({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
    credentials: true,
    preflightContinue: false,
    optionsSuccessStatus: 204
}));
// Apply custom CORS middleware to ensure all headers are properly set
app.use(corsMiddleware_1.corsMiddleware);
// Handle OPTIONS preflight requests explicitly
app.options('*', (req, res) => {
    res.status(204).end();
});
// Middleware for JSON and URL-encoded form data
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
// Create a singleton Prisma client instance
exports.prisma = new client_1.PrismaClient({
    datasources: {
        db: {
            url: process.env.DATABASE_URL,
        },
    },
    log: ['query', 'info', 'warn', 'error'],
    // Add connection handling parameters to avoid prepared statement errors
    errorFormat: 'pretty',
});
// Global logging for queries (disable in production for performance)
if (process.env.NODE_ENV !== 'production') {
    exports.prisma.$use(async (params, next) => {
        const before = Date.now();
        const result = await next(params);
        const after = Date.now();
        return result;
    });
}
// Database connection with retry logic and connection handling
async function connectWithRetry(retries = 5, delay = 5000) {
    let currentAttempt = 0;
    while (currentAttempt < retries) {
        try {
            await exports.prisma.$connect();
            console.log('Successfully connected to database');
            // Test query to verify connection works
            const testResult = await exports.prisma.$queryRaw `SELECT 1 as test`;
            return true;
        }
        catch (error) {
            currentAttempt++;
            console.error('Database connection error:', {
                message: error.message,
                code: error.code,
                attempt: currentAttempt,
                maxRetries: retries
            });
            // Attempt to disconnect cleanly before retrying
            try {
                await exports.prisma.$disconnect();
                console.log('Disconnected Prisma client before retry');
            }
            catch (disconnectError) {
                console.error('Error disconnecting Prisma client:', disconnectError);
            }
            if (currentAttempt >= retries) {
                console.error('Maximum retries reached. Database connection failed.');
                // Don't exit process - allow API to run in a degraded state
                return false;
            }
            console.log(`Retrying in ${delay}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
    return false;
}
// Start database connection process - don't block server startup
connectWithRetry().then(success => {
    if (success) {
        console.log('Database is ready to accept connections');
    }
    else {
        console.warn('Server running without database connection');
    }
});
// Health check endpoint to monitor server status
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});
// Routes
app.use('/api/users', userRoutes_1.default);
app.use('/api/categories', categoryRoutes_1.default);
app.use('/api/items', itemRoutes_1.default);
app.use('/api/menus', menuRoutes_1.default);
app.use('/api/tables', tableRoutes_1.default);
app.use('/api', cartRoutes_1.default);
app.use('/api', orderRoutes_1.default);
// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Application error:', err.stack);
    res.status(500).json({
        message: err.message || 'Something went wrong!',
        error: process.env.NODE_ENV === 'development' ? err : {}
    });
});
// Cleanup on server shutdown
process.on('SIGINT', async () => {
    console.log('Server shutting down, closing database connections...');
    await exports.prisma.$disconnect();
    process.exit(0);
});
process.on('SIGTERM', async () => {
    console.log('Server terminating, closing database connections...');
    await exports.prisma.$disconnect();
    process.exit(0);
});
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
