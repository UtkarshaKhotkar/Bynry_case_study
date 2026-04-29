// Alert routes - defines API endpoints for alerts

const express = require('express');
const router = express.Router();
const alertController = require('../controllers/alertController');

/**
 * GET /api/companies/:company_id/alerts/low-stock
 * Get low stock alerts for a specific company
 * Query parameters:
 * - days: Number of days to look back for recent sales (default: 30, max: 365)
 */
router.get('/companies/:company_id/alerts/low-stock', alertController.getLowStockAlerts);

/**
 * GET /api/alerts/health
 * Health check endpoint for the alerts service
 */
router.get('/alerts/health', alertController.healthCheck);

module.exports = router;
