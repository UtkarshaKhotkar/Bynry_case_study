// Mock sales data (recent sales for analysis)
const salesOrders = [
  {
    id: 1,
    company_id: 1,
    order_number: "SO-2024-001",
    customer_name: "ABC Corporation",
    status: "COMPLETED",
    total_amount: 2599.98,
    created_at: "2024-04-20T10:30:00Z"
  },
  {
    id: 2,
    company_id: 1,
    order_number: "SO-2024-002",
    customer_name: "XYZ Industries",
    status: "SHIPPED",
    total_amount: 179.96,
    created_at: "2024-04-22T14:15:00Z"
  },
  {
    id: 3,
    company_id: 2,
    order_number: "SO-2024-003",
    customer_name: "Retail Store Co.",
    status: "COMPLETED",
    total_amount: 1199.96,
    created_at: "2024-04-21T09:45:00Z"
  },
  {
    id: 4,
    company_id: 2,
    order_number: "SO-2024-004",
    customer_name: "Office Supply Inc.",
    status: "COMPLETED",
    total_amount: 399.99,
    created_at: "2024-04-23T16:20:00Z"
  },
  {
    id: 5,
    company_id: 3,
    order_number: "SO-2024-005",
    customer_name: "Factory Direct",
    status: "SHIPPED",
    total_amount: 2249.85,
    created_at: "2024-04-19T11:10:00Z"
  }
];

// Sales order items (what products were sold)
const salesOrderItems = [
  {
    order_id: 1,
    product_id: 1,
    warehouse_id: 1,
    quantity: 2,
    unit_price: 1299.99
  },
  {
    order_id: 2,
    product_id: 2,
    warehouse_id: 1,
    quantity: 6,
    unit_price: 29.99
  },
  {
    order_id: 3,
    product_id: 5,
    warehouse_id: 3,
    quantity: 3,
    unit_price: 399.99
  },
  {
    order_id: 4,
    product_id: 7,
    warehouse_id: 3,
    quantity: 5,
    unit_price: 79.99
  },
  {
    order_id: 5,
    product_id: 1,
    warehouse_id: 2,
    quantity: 1,
    unit_price: 1299.99
  },
  {
    order_id: 5,
    product_id: 4,
    warehouse_id: 5,
    quantity: 8,
    unit_price: 89.99
  },
  {
    order_id: 5,
    product_id: 8,
    warehouse_id: 5,
    quantity: 3,
    unit_price: 149.99
  }
];

module.exports = {
  salesOrders,
  salesOrderItems
};
