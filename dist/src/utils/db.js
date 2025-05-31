"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// db.ts
const pg_1 = require("pg");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
// Create a connection pool using direct parameters instead of connection string
const pool = new pg_1.Pool({
    host: process.env.PGHOST || 'a2z.ch0wmqcmujzi.ap-south-1.rds.amazonaws.com',
    port: parseInt(process.env.PGPORT || '5432'),
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || 'A2Z#aws_rds',
    database: process.env.PGDATABASE || 'a2z_db',
    ssl: {
        rejectUnauthorized: false
    },
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
});
exports.default = pool;
