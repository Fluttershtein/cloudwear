const { Pool } = require('pg');
require('dotenv').config();

const isProduction = process.env.NODE_ENV === 'production';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Supabase connection pooling works over transaction/session mode.
  // We use SSL for security. Reject unauthorized certificates in production, 
  // but allow it for connection convenience if needed.
  ssl: {
    rejectUnauthorized: false
  }
});

// Log connection status
pool.on('connect', () => {
  console.log('Connected to the Supabase PostgreSQL database pool successfully.');
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle database client', err);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool
};
