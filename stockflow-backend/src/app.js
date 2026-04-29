// Main Express application for StockFlow Backend

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

// Import routes
const alertRoutes = require('./routes/alertRoutes');

// Initialize Express app
const app = express();

// Middleware setup
app.use(helmet()); // Security headers
app.use(cors()); // Enable CORS for all routes
app.use(morgan('combined')); // HTTP request logging
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// API routes
app.use('/api', alertRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'StockFlow Backend API',
    version: '1.0.0',
    endpoints: {
      'Low Stock Alerts': '/api/companies/:company_id/alerts/low-stock',
      'Health Check': '/api/alerts/health'
    }
  });
});

// 404 handler for undefined routes
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.originalUrl} not found`
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Global error handler:', err);
  
  // Don't leak error details in production
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  res.status(err.status || 500).json({
    error: isDevelopment ? err.message : 'Internal Server Error',
    ...(isDevelopment && { stack: err.stack })
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 StockFlow Backend API running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/alerts/health`);
  console.log(`📦 Low stock alerts: http://localhost:${PORT}/api/companies/1/alerts/low-stock`);
});

module.exports = app;
