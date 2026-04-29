// Alert service - handles business logic for low stock alerts

// Import all mock data
const companies = require('../data/companies');
const warehouses = require('../data/warehouses');
const products = require('../data/products');
const inventory = require('../data/inventory');
const { suppliers, productSuppliers } = require('../data/suppliers');
const { salesOrders, salesOrderItems } = require('../data/sales');

/**
 * Get low stock alerts for a specific company
 * @param {number} companyId - Company ID
 * @param {number} days - Number of days to look back for recent sales (default: 30)
 * @returns {Object} - Alerts data with total count
 */
function getLowStockAlerts(companyId, days = 30) {
  // Validate company exists
  const company = companies.find(c => c.id === parseInt(companyId));
  if (!company) {
    throw new Error('Company not found');
  }

  // Get company's warehouses
  const companyWarehouses = warehouses.filter(w => w.company_id === parseInt(companyId));
  const warehouseIds = companyWarehouses.map(w => w.id);

  // Get inventory for company's warehouses
  const companyInventory = inventory.filter(inv => 
    warehouseIds.includes(inv.warehouse_id) && inv.quantity < inv.reorder_threshold
  );

  // Get recent sales for the company (within specified days)
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  
  const recentSalesOrders = salesOrders.filter(order => 
    order.company_id === parseInt(companyId) &&
    ['COMPLETED', 'SHIPPED'].includes(order.status) &&
    new Date(order.created_at) >= cutoffDate
  );

  const recentSalesOrderIds = recentSalesOrders.map(order => order.id);
  const recentSalesItems = salesOrderItems.filter(item => 
    recentSalesOrderIds.includes(item.order_id)
  );

  // Calculate recent sales by product and warehouse
  const recentSalesMap = {};
  recentSalesItems.forEach(item => {
    const key = `${item.product_id}-${item.warehouse_id}`;
    if (!recentSalesMap[key]) {
      recentSalesMap[key] = 0;
    }
    recentSalesMap[key] += item.quantity;
  });

  // Build alerts array
  const alerts = [];

  companyInventory.forEach(inv => {
    const key = `${inv.product_id}-${inv.warehouse_id}`;
    const recentSalesQuantity = recentSalesMap[key] || 0;

    // Only include products with recent sales activity
    if (recentSalesQuantity > 0) {
      const product = products.find(p => p.id === inv.product_id);
      const warehouse = companyWarehouses.find(w => w.id === inv.warehouse_id);
      
      // Get primary supplier for this product
      const productSupplier = productSuppliers.find(ps => 
        ps.product_id === inv.product_id && ps.is_primary
      );
      const supplier = productSupplier ? suppliers.find(s => s.id === productSupplier.supplier_id) : null;

      // Calculate days until stockout based on recent sales rate
      let daysUntilStockout = null;
      if (recentSalesQuantity > 0 && inv.quantity > 0) {
        const dailySalesRate = recentSalesQuantity / days;
        daysUntilStockout = Math.floor(inv.quantity / dailySalesRate);
      }

      // Determine stock status
      let stockStatus;
      if (inv.quantity <= 0) {
        stockStatus = 'OUT_OF_STOCK';
      } else if (inv.quantity < inv.reorder_threshold) {
        stockStatus = 'CRITICAL';
      } else if (inv.quantity < inv.reorder_threshold * 2) {
        stockStatus = 'LOW';
      } else {
        stockStatus = 'OK';
      }

      // Calculate urgency level
      let urgency;
      if (stockStatus === 'OUT_OF_STOCK') {
        urgency = 'CRITICAL';
      } else if (stockStatus === 'CRITICAL') {
        urgency = 'HIGH';
      } else if (daysUntilStockout !== null && daysUntilStockout <= 7) {
        urgency = 'HIGH';
      } else if (daysUntilStockout !== null && daysUntilStockout <= 14) {
        urgency = 'MEDIUM';
      } else {
        urgency = 'LOW';
      }

      const alert = {
        product: {
          id: product.id,
          name: product.name,
          sku: product.sku
        },
        warehouse: {
          id: warehouse.id,
          name: warehouse.name,
          location: warehouse.location
        },
        stock: {
          current_quantity: inv.quantity,
          reorder_threshold: inv.reorder_threshold,
          status: stockStatus,
          days_until_stockout: daysUntilStockout
        },
        recent_activity: {
          sales_quantity: recentSalesQuantity,
          analysis_period_days: days
        },
        supplier: supplier ? {
          id: supplier.id,
          name: supplier.name,
          email: supplier.email,
          phone: supplier.phone,
          lead_time_days: supplier.lead_time_days
        } : null,
        urgency: urgency
      };

      alerts.push(alert);
    }
  });

  // Sort alerts by urgency and days until stockout
  alerts.sort((a, b) => {
    const urgencyOrder = { 'CRITICAL': 0, 'HIGH': 1, 'MEDIUM': 2, 'LOW': 3 };
    const urgencyDiff = urgencyOrder[a.urgency] - urgencyOrder[b.urgency];
    
    if (urgencyDiff !== 0) return urgencyDiff;
    
    // If same urgency, sort by days until stockout (ascending)
    const aDays = a.stock.days_until_stockout === null ? Infinity : a.stock.days_until_stockout;
    const bDays = b.stock.days_until_stockout === null ? Infinity : b.stock.days_until_stockout;
    
    return aDays - bDays;
  });

  return {
    alerts: alerts,
    total_alerts: alerts.length,
    meta: {
      company_id: parseInt(companyId),
      company_name: company.name,
      analysis_period_days: days,
      generated_at: new Date().toISOString()
    }
  };
}

module.exports = {
  getLowStockAlerts
};
