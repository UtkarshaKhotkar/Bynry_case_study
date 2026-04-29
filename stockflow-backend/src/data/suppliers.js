// Mock suppliers data
const suppliers = [
  {
    id: 1,
    name: "TechComponents Inc.",
    email: "orders@techcomponents.com",
    phone: "555-0101",
    lead_time_days: 7
  },
  {
    id: 2,
    name: "Global Electronics",
    email: "sales@globalelectronics.com",
    phone: "555-0102",
    lead_time_days: 10
  },
  {
    id: 3,
    name: "Peripherals Plus",
    email: "contact@peripheralsplus.com",
    phone: "555-0103",
    lead_time_days: 5
  },
  {
    id: 4,
    name: "Display Solutions",
    email: "orders@displaysolutions.com",
    phone: "555-0104",
    lead_time_days: 14
  }
];

// Product suppliers relationship (many-to-many)
const productSuppliers = [
  {
    product_id: 1,
    supplier_id: 1,
    supplier_sku: "LP-15-TECH",
    unit_cost: 950.00,
    min_order_quantity: 5,
    is_primary: true
  },
  {
    product_id: 1,
    supplier_id: 2,
    supplier_sku: "LP-15-GLOBAL",
    unit_cost: 980.00,
    min_order_quantity: 10,
    is_primary: false
  },
  {
    product_id: 2,
    supplier_id: 3,
    supplier_sku: "WM-PLUS",
    unit_cost: 12.50,
    min_order_quantity: 50,
    is_primary: true
  },
  {
    product_id: 3,
    supplier_id: 3,
    supplier_sku: "UCH-PLUS",
    unit_cost: 22.00,
    min_order_quantity: 25,
    is_primary: true
  },
  {
    product_id: 4,
    supplier_id: 1,
    supplier_sku: "MK-TECH",
    unit_cost: 45.00,
    min_order_quantity: 10,
    is_primary: true
  },
  {
    product_id: 5,
    supplier_id: 4,
    supplier_sku: "MON-27-DISP",
    unit_cost: 280.00,
    min_order_quantity: 3,
    is_primary: true
  },
  {
    product_id: 6,
    supplier_id: 3,
    supplier_sku: "DL-PLUS",
    unit_cost: 18.00,
    min_order_quantity: 20,
    is_primary: true
  },
  {
    product_id: 7,
    supplier_id: 3,
    supplier_sku: "WC-PLUS",
    unit_cost: 35.00,
    min_order_quantity: 15,
    is_primary: true
  },
  {
    product_id: 8,
    supplier_id: 1,
    supplier_sku: "HS-TECH",
    unit_cost: 85.00,
    min_order_quantity: 8,
    is_primary: true
  }
];

module.exports = {
  suppliers,
  productSuppliers
};
