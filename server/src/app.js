const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const crmRoutes = require('./routes/crmRoutes');
const erpRoutes = require('./routes/erpRoutes');
const wmsRoutes = require('./routes/wmsRoutes');
const cloudRoutes = require('./routes/cloudRoutes');
const migrationRoutes = require('./routes/migrationRoutes');
const networkRoutes = require('./routes/networkRoutes');
const auditRoutes = require('./routes/auditRoutes');

const app = express();

// 1. HTTP Security Headers
app.use(helmet());

// 2. CORS setup (Allow all origins for development/testing ease)
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// 3. Request parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 4. Request logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// 5. Rate limiting (200 requests per 15 minutes per IP)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 200, 
  message: {
    success: false,
    error: 'Too many requests from this IP address. Please try again after 15 minutes.'
  }
});
app.use('/api', limiter);

// 6. Health check route
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'healthy',
    timestamp: new Date()
  });
});

// 7. Register routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/crm', crmRoutes);
app.use('/api/erp', erpRoutes);
app.use('/api/wms', wmsRoutes);
app.use('/api/cloud', cloudRoutes);
app.use('/api/migration', migrationRoutes);
app.use('/api/network', networkRoutes);
app.use('/api/audit', auditRoutes);

// 8. 404 Handler
app.use((req, res, next) => {
  const error = new Error(`Resource not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});

// 9. Centralized error handling middleware
app.use(errorHandler);

// Listen to port
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`[Server] running in [${process.env.NODE_ENV || 'development'}] mode on port ${PORT}`);
});

module.exports = app;
