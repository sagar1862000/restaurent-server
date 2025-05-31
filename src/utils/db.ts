// db.ts
import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

// Create a connection pool using direct parameters instead of connection string
const pool = new Pool({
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

export default pool;
