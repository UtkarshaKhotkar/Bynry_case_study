// Alert controller - handles HTTP requests for alerts

const { getLowStockAlerts } = require('../services/alertService');

/**
 * Get low stock alerts for a company
 * GET /api/companies/:company_id/alerts/low-stock
 */
exports.getLowStockAlerts = async (req, res) => {
  try {
    const { company_id } = req.params;
    const { days = 30 } = req.query; // Optional query parameter for analysis period

    // Validate company_id parameter
    if (!company_id || isNaN(company_id)) {
      return res.status(400).json({
        error: 'Invalid company_id parameter',
        message: 'Company ID must be a valid number'
      });
    }

    // Validate days parameter
    const analysisDays = parseInt(days);
    if (isNaN(analysisDays) || analysisDays < 1 || analysisDays > 365) {
      return res.status(400).json({
        error: 'Invalid days parameter',
        message: 'Days must be a number between 1 and 365'
      });
    }

    // Get alerts from service layer
    const alertsData = getLowStockAlerts(company_id, analysisDays);

    // Return successful response
    res.status(200).json(alertsData);

  } catch (error) {
    // Handle specific error cases
    if (error.message === 'Company not found') {
      return res.status(404).json({
        error: 'Company not found',
        message: `No company exists with ID: ${req.params.company_id}`
      });
    }

    // Handle unexpected errors
    console.error('Error in getLowStockAlerts controller:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch low stock alerts'
    });
  }
};

/**
 * Health check endpoint for alerts service
 * GET /api/alerts/health
 */
exports.healthCheck = (req, res) => {
  res.status(200).json({
    status: 'healthy',
    service: 'alerts-service',
    timestamp: new Date().toISOString()
  });
};
