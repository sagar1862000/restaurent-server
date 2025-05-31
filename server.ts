import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
const { Server } = require('socket.io');
const socketHandler = require('./src/utils/socketHandler');
const http = require('http');
import userRoutes from './src/routes/userRoutes';
import categoryRoutes from './src/routes/categoryRoutes';
import itemRoutes from './src/routes/itemRoutes';
import menuRoutes from './src/routes/menuRoutes';
import tableRoutes from './src/routes/tableRoutes';
import cartRoutes from './src/routes/cartRoutes';
import orderRoutes from './src/routes/orderRoutes';
import { PrismaClient } from '.prisma/client';
import { corsMiddleware } from './src/middleware/corsMiddleware';
import pool from './src/utils/db';


dotenv.config();
const app = express();

const server = http.createServer(app);

export const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'DELETE', 'PUT']
  }
});

app.get("/test-db", async (_req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({
      success: true,
      message: "Database connection successful",
      timestamp: result.rows[0].now
    });
  } catch (error) {
    console.error('Database connection error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      code: (error as any).code,
      errno: (error as any).errno,
      syscall: (error as any).syscall,
      hostname: (error as any).hostname
    });
    res.status(500).json({
      success: false,
      message: "Database connection failed",
      error: error instanceof Error ? error.message : 'Unknown error',
      details: {
        code: (error as any).code,
        errno: (error as any).errno,
        syscall: (error as any).syscall,
        hostname: (error as any).hostname
      }
    });
  }
});

socketHandler(io);
// Apply standard CORS middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
  credentials: true,
  preflightContinue: false,
  optionsSuccessStatus: 204
}));

// Apply custom CORS middleware to ensure all headers are properly set
app.use(corsMiddleware);

// Handle OPTIONS preflight requests explicitly
app.options('*', (req, res) => {
  res.status(204).end();
});


// Middleware for JSON and URL-encoded form data
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Create a singleton Prisma client instance
export const prisma = new PrismaClient({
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
  prisma.$use(async (params, next) => {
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
      await prisma.$connect();
      console.log('Successfully connected to database');

      // Test query to verify connection works
      const testResult = await prisma.$queryRaw`SELECT 1 as test`;

      return true;
    } catch (error: any) {
      currentAttempt++;
      console.error('Database connection error:', {
        message: error.message,
        code: error.code,
        attempt: currentAttempt,
        maxRetries: retries
      });

      // Attempt to disconnect cleanly before retrying
      try {
        await prisma.$disconnect();
        console.log('Disconnected Prisma client before retry');
      } catch (disconnectError) {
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
  } else {
    console.warn('Server running without database connection');
  }
});

// Health check endpoint to monitor server status
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/menus', menuRoutes);
app.use('/api/tables', tableRoutes);
app.use('/api', cartRoutes);
app.use('/api', orderRoutes);

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Application error:', err.stack);
  res.status(500).json({
    message: err.message || 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
});

// Cleanup on server shutdown
process.on('SIGINT', async () => {
  console.log('Server shutting down, closing database connections...');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('Server terminating, closing database connections...');
  await prisma.$disconnect();
  process.exit(0);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));