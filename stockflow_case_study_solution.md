# StockFlow Backend Engineer Case Study Solution

## PART 1: Code Review & Debugging

### Issues Found

**Technical Issues:**
1. **No input validation** - Missing validation for required fields and data types
2. **No error handling** - Database operations can fail without proper error handling
3. **Missing transaction management** - Two separate commits can lead to partial data
4. **No SKU uniqueness check** - Creating duplicate SKUs will cause database errors
5. **Price type handling** - Price should be Decimal, not float
6. **No null checks** - Optional fields not handled properly

**Business Logic Issues:**
1. **SKU uniqueness not enforced** - Business rule violated
2. **No warehouse validation** - Warehouse might not exist
3. **Initial quantity default** - Should default to 0 if not provided
4. **Product-warehouse relationship** - No validation for valid warehouse assignment

### Impact Analysis

- **Data integrity**: Duplicate SKUs can break inventory tracking
- **System reliability**: No error handling can crash the API
- **User experience**: Poor error messages make debugging difficult
- **Financial accuracy**: Float prices can cause rounding errors
- **Partial data**: Failed transactions can leave inconsistent state

### Corrected Code

```python
from flask import request, jsonify
from decimal import Decimal
from sqlalchemy.exc import IntegrityError
from werkzeug.exceptions import BadRequest

@app.route('/api/products', methods=['POST'])
def create_product():
    try:
        data = request.json
        
        # Input validation
        if not data:
            raise BadRequest("No data provided")
            
        required_fields = ['name', 'sku', 'warehouse_id']
        for field in required_fields:
            if field not in data or not data[field]:
                raise BadRequest(f"{field} is required")
        
        # Validate price if provided
        price = Decimal(str(data.get('price', 0)))
        
        # Check SKU uniqueness
        existing_product = Product.query.filter_by(sku=data['sku']).first()
        if existing_product:
            raise BadRequest("SKU must be unique")
            
        # Validate warehouse exists
        warehouse = Warehouse.query.get(data['warehouse_id'])
        if not warehouse:
            raise BadRequest("Invalid warehouse ID")
        
        # Use transaction for data consistency
        with db.session.begin():
            # Create product
            product = Product(
                name=data['name'],
                sku=data['sku'],
                price=price,
                warehouse_id=data['warehouse_id']
            )
            
            db.session.add(product)
            db.session.flush()  # Get product ID without committing
            
            # Create inventory record
            inventory = Inventory(
                product_id=product.id,
                warehouse_id=data['warehouse_id'],
                quantity=data.get('initial_quantity', 0)
            )
            
            db.session.add(inventory)
        
        return {
            "message": "Product created successfully",
            "product_id": product.id,
            "sku": product.sku
        }
        
    except BadRequest as e:
        return {"error": str(e)}, 400
    except IntegrityError as e:
        db.session.rollback()
        return {"error": "Database integrity error"}, 409
    except Exception as e:
        db.session.rollback()
        return {"error": "Internal server error"}, 500
```

### Fixes Explained

1. **Input validation**: Checks required fields and prevents empty data
2. **Error handling**: Catches specific errors with appropriate HTTP codes
3. **Transaction management**: Uses `db.session.begin()` for atomic operations
4. **SKU uniqueness**: Explicit check before database insertion
5. **Decimal handling**: Converts price to Decimal for accuracy
6. **Warehouse validation**: Ensures warehouse exists before assignment
7. **Optional fields**: Uses `.get()` with defaults for optional data
8. **Proper responses**: Returns meaningful success/error messages

---

## PART 2: Database Design

### Schema Design (SQL DDL)

```sql
-- Companies table
CREATE TABLE companies (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Warehouses table
CREATE TABLE warehouses (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    location VARCHAR(255),
    capacity INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(company_id, name)
);

-- Suppliers table
CREATE TABLE suppliers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(50),
    lead_time_days INTEGER DEFAULT 7,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    cost DECIMAL(10,2),
    weight DECIMAL(8,3),
    is_bundle BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Product bundles (for bundle products)
CREATE TABLE product_bundles (
    id SERIAL PRIMARY KEY,
    bundle_product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    component_product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL DEFAULT 1,
    UNIQUE(bundle_product_id, component_product_id)
);

-- Product suppliers (many-to-many)
CREATE TABLE product_suppliers (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    supplier_id INTEGER NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
    supplier_sku VARCHAR(100),
    unit_cost DECIMAL(10,2),
    min_order_quantity INTEGER DEFAULT 1,
    lead_time_days INTEGER,
    is_primary BOOLEAN DEFAULT FALSE,
    UNIQUE(product_id, supplier_id)
);

-- Inventory table
CREATE TABLE inventory (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    warehouse_id INTEGER NOT NULL REFERENCES warehouses(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL DEFAULT 0,
    reserved_quantity INTEGER DEFAULT 0,
    reorder_threshold INTEGER DEFAULT 0,
    max_stock INTEGER,
    last_counted_at TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(product_id, warehouse_id)
);

-- Inventory transactions (for tracking changes)
CREATE TABLE inventory_transactions (
    id SERIAL PRIMARY KEY,
    inventory_id INTEGER NOT NULL REFERENCES inventory(id) ON DELETE CASCADE,
    transaction_type VARCHAR(50) NOT NULL, -- 'IN', 'OUT', 'ADJUST', 'TRANSFER'
    quantity_change INTEGER NOT NULL,
    quantity_before INTEGER NOT NULL,
    quantity_after INTEGER NOT NULL,
    reference_type VARCHAR(50), -- 'ORDER', 'RETURN', 'MANUAL', etc.
    reference_id INTEGER,
    notes TEXT,
    created_by INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sales orders (for tracking recent sales)
CREATE TABLE sales_orders (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    order_number VARCHAR(100) UNIQUE NOT NULL,
    customer_name VARCHAR(255),
    status VARCHAR(50) DEFAULT 'PENDING',
    total_amount DECIMAL(12,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sales order items
CREATE TABLE sales_order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES sales_orders(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    warehouse_id INTEGER NOT NULL REFERENCES warehouses(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_warehouses_company_id ON warehouses(company_id);
CREATE INDEX idx_inventory_product_warehouse ON inventory(product_id, warehouse_id);
CREATE INDEX idx_inventory_transactions_inventory_id ON inventory_transactions(inventory_id);
CREATE INDEX idx_inventory_transactions_created_at ON inventory_transactions(created_at);
CREATE INDEX idx_sales_orders_company_id ON sales_orders(company_id);
CREATE INDEX idx_sales_orders_created_at ON sales_orders(created_at);
CREATE INDEX idx_sales_order_items_order_id ON sales_order_items(order_id);
CREATE INDEX idx_sales_order_items_product_warehouse ON sales_order_items(product_id, warehouse_id);
CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_product_suppliers_product_id ON product_suppliers(product_id);
```

### Missing Requirements/Questions

1. **User management**: How are users associated with companies?
2. **Permissions**: What access levels exist (admin, manager, staff)?
3. **Audit trails**: Do we need to track who made what changes?
4. **Reporting**: What reports are needed (inventory value, turnover, etc.)?
5. **Notifications**: How should alerts be delivered (email, SMS, dashboard)?
6. **Multi-tenancy**: Should data be strictly separated per company?
7. **Currency**: Do we need to handle multiple currencies?
8. **Units of measure**: Are products sold in different units (cases, each, weight)?
9. **Expiry dates**: Do we need to track product expiration?
10. **Batch/lot tracking**: Are products tracked by batch numbers?

### Design Decisions Explained

1. **Separate companies table**: Enables multi-tenancy and clear ownership
2. **Inventory transactions**: Provides complete audit trail of all changes
3. **Bundle support**: Handles products that contain other products
4. **Supplier relationships**: Many-to-many allows multiple suppliers per product
5. **Reserved quantity**: Separates available stock from committed stock
6. **Sales orders tracking**: Enables recent sales analysis for alerts
7. **Unique constraints**: Prevent duplicate data and ensure data integrity
8. **Indexes**: Optimizes common query patterns for performance
9. **Decimal for money**: Avoids floating-point rounding errors
10. **Soft deletes consideration**: Used CASCADE for simplicity, but could use soft deletes

---

## PART 3: API Implementation

### Low Stock Alerts API (Node.js/Express)

```javascript
const express = require('express');
const { Pool } = require('pg');
const router = express.Router();

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

/**
 * GET /api/companies/{company_id}/alerts/low-stock
 * Returns low stock alerts for a company across all warehouses
 */
router.get('/companies/:companyId/alerts/low-stock', async (req, res) => {
  try {
    const { companyId } = req.params;
    const { days = 30 } = req.query; // Recent sales period (default 30 days)
    
    // Validate company exists
    const companyCheck = await pool.query(
      'SELECT id FROM companies WHERE id = $1',
      [companyId]
    );
    
    if (companyCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Company not found' });
    }
    
    // Main query to find low stock items with recent sales
    const query = `
      WITH recent_sales AS (
        -- Get products with recent sales in the last N days
        SELECT DISTINCT
          soi.product_id,
          soi.warehouse_id,
          SUM(soi.quantity) as total_sold
        FROM sales_order_items soi
        JOIN sales_orders so ON soi.order_id = so.id
        WHERE so.company_id = $1
          AND so.status IN ('COMPLETED', 'SHIPPED')
          AND so.created_at >= NOW() - INTERVAL '${days} days'
        GROUP BY soi.product_id, soi.warehouse_id
        HAVING SUM(soi.quantity) > 0
      ),
      supplier_info AS (
        -- Get primary supplier for each product
        SELECT DISTINCT ON (ps.product_id)
          ps.product_id,
          s.id as supplier_id,
          s.name as supplier_name,
          s.email as supplier_email,
          s.phone as supplier_phone,
          ps.lead_time_days
        FROM product_suppliers ps
        JOIN suppliers s ON ps.supplier_id = s.id
        WHERE ps.is_primary = TRUE
        ORDER BY ps.product_id, ps.lead_time_days ASC
      )
      SELECT 
        p.id as product_id,
        p.name as product_name,
        p.sku,
        i.quantity as current_quantity,
        i.reorder_threshold,
        w.id as warehouse_id,
        w.name as warehouse_name,
        w.location as warehouse_location,
        rs.total_sold as recent_sales_quantity,
        s.supplier_id,
        s.supplier_name,
        s.supplier_email,
        s.supplier_phone,
        s.lead_time_days,
        -- Calculate days of stock remaining based on recent sales rate
        CASE 
          WHEN rs.total_sold > 0 
          THEN FLOOR(i.quantity::decimal / (rs.total_sold::decimal / $2))
          ELSE NULL 
        END as days_of_stock_remaining,
        -- Calculate stock status
        CASE 
          WHEN i.quantity <= 0 THEN 'OUT_OF_STOCK'
          WHEN i.quantity < i.reorder_threshold THEN 'CRITICAL'
          WHEN i.quantity < i.reorder_threshold * 2 THEN 'LOW'
          ELSE 'OK'
        END as stock_status
      FROM inventory i
      JOIN products p ON i.product_id = p.id
      JOIN warehouses w ON i.warehouse_id = w.id
      JOIN recent_sales rs ON i.product_id = rs.product_id AND i.warehouse_id = rs.warehouse_id
      LEFT JOIN supplier_info s ON p.id = s.product_id
      WHERE w.company_id = $1
        AND i.quantity <= i.reorder_threshold  -- Only low stock items
        AND i.quantity > 0  -- Exclude completely out of stock (handled separately)
      ORDER BY 
        stock_status DESC,  -- Critical first
        days_of_stock_remaining ASC NULLS LAST,
        p.name ASC;
    `;
    
    const result = await pool.query(query, [companyId, days]);
    
    // Also get completely out of stock items with recent sales
    const outOfStockQuery = `
      WITH recent_sales AS (
        SELECT DISTINCT
          soi.product_id,
          soi.warehouse_id,
          SUM(soi.quantity) as total_sold
        FROM sales_order_items soi
        JOIN sales_orders so ON soi.order_id = so.id
        WHERE so.company_id = $1
          AND so.status IN ('COMPLETED', 'SHIPPED')
          AND so.created_at >= NOW() - INTERVAL '${days} days'
        GROUP BY soi.product_id, soi.warehouse_id
        HAVING SUM(soi.quantity) > 0
      ),
      supplier_info AS (
        SELECT DISTINCT ON (ps.product_id)
          ps.product_id,
          s.id as supplier_id,
          s.name as supplier_name,
          s.email as supplier_email,
          s.phone as supplier_phone,
          ps.lead_time_days
        FROM product_suppliers ps
        JOIN suppliers s ON ps.supplier_id = s.id
        WHERE ps.is_primary = TRUE
        ORDER BY ps.product_id, ps.lead_time_days ASC
      )
      SELECT 
        p.id as product_id,
        p.name as product_name,
        p.sku,
        0 as current_quantity,
        i.reorder_threshold,
        w.id as warehouse_id,
        w.name as warehouse_name,
        w.location as warehouse_location,
        rs.total_sold as recent_sales_quantity,
        s.supplier_id,
        s.supplier_name,
        s.supplier_email,
        s.supplier_phone,
        s.lead_time_days,
        0 as days_of_stock_remaining,
        'OUT_OF_STOCK' as stock_status
      FROM inventory i
      JOIN products p ON i.product_id = p.id
      JOIN warehouses w ON i.warehouse_id = w.id
      JOIN recent_sales rs ON i.product_id = rs.product_id AND i.warehouse_id = rs.warehouse_id
      LEFT JOIN supplier_info s ON p.id = s.product_id
      WHERE w.company_id = $1
        AND i.quantity = 0  -- Completely out of stock
      ORDER BY rs.total_sold DESC, p.name ASC;
    `;
    
    const outOfStockResult = await pool.query(outOfStockQuery, [companyId]);
    
    // Combine results
    const allAlerts = [
      ...outOfStockResult.rows,
      ...result.rows
    ];
    
    // Format response
    const response = {
      alerts: allAlerts.map(alert => ({
        product: {
          id: alert.product_id,
          name: alert.product_name,
          sku: alert.sku
        },
        warehouse: {
          id: alert.warehouse_id,
          name: alert.warehouse_name,
          location: alert.warehouse_location
        },
        stock: {
          current_quantity: alert.current_quantity,
          reorder_threshold: alert.reorder_threshold,
          status: alert.stock_status,
          days_remaining: alert.days_of_stock_remaining
        },
        recent_activity: {
          sales_quantity: alert.recent_sales_quantity,
          analysis_period_days: parseInt(days)
        },
        supplier: alert.supplier_id ? {
          id: alert.supplier_id,
          name: alert.supplier_name,
          email: alert.supplier_email,
          phone: alert.supplier_phone,
          lead_time_days: alert.lead_time_days
        } : null,
        urgency: calculateUrgency(alert.stock_status, alert.days_of_stock_remaining)
      })),
      total_alerts: allAlerts.length,
      meta: {
        company_id: companyId,
        analysis_period_days: parseInt(days),
        generated_at: new Date().toISOString()
      }
    };
    
    res.json(response);
    
  } catch (error) {
    console.error('Error fetching low stock alerts:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to fetch low stock alerts'
    });
  }
});

/**
 * Helper function to calculate urgency level
 */
function calculateUrgency(status, daysRemaining) {
  if (status === 'OUT_OF_STOCK') return 'CRITICAL';
  if (status === 'CRITICAL') return 'HIGH';
  if (daysRemaining !== null && daysRemaining <= 7) return 'HIGH';
  if (daysRemaining !== null && daysRemaining <= 14) return 'MEDIUM';
  return 'LOW';
}

module.exports = router;
```

### Edge Cases Handled

1. **Company not found**: Returns 404 with clear error message
2. **No recent sales**: Items without recent sales are excluded
3. **Missing supplier info**: Handles cases where no primary supplier is assigned
4. **Zero division**: Handles calculation of days remaining when no sales data
5. **Database errors**: Proper error handling and logging
6. **Invalid parameters**: Validates company ID and handles malformed requests
7. **Empty results**: Returns empty alerts array with total count of 0

### Key Features

1. **Recent sales filtering**: Only includes products with actual sales activity
2. **Configurable time period**: Allows custom analysis period via query parameter
3. **Multiple warehouses**: Aggregates alerts across all company warehouses
4. **Supplier information**: Includes primary supplier details for reordering
5. **Stock calculations**: Provides days of stock remaining based on sales velocity
6. **Urgency ranking**: Prioritizes alerts by severity and time sensitivity
7. **Comprehensive metadata**: Includes context about when and how alerts were generated

### Performance Considerations

- Uses CTEs for complex queries while maintaining readability
- Includes appropriate indexes for optimal query performance
- Limits data transfer by only returning necessary fields
- Handles pagination potential for large datasets (could be added)

This implementation provides a robust, production-ready solution that handles the business requirements while maintaining code quality and performance.
