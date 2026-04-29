// Mock inventory data
const inventory = [
  {
    id: 1,
    product_id: 1,
    warehouse_id: 1,
    quantity: 15,
    reorder_threshold: 20,
    last_counted_at: "2024-04-25T10:00:00Z"
  },
  {
    id: 2,
    product_id: 1,
    warehouse_id: 2,
    quantity: 8,
    reorder_threshold: 15,
    last_counted_at: "2024-04-24T15:30:00Z"
  },
  {
    id: 3,
    product_id: 2,
    warehouse_id: 1,
    quantity: 45,
    reorder_threshold: 30,
    last_counted_at: "2024-04-26T09:00:00Z"
  },
  {
    id: 4,
    product_id: 2,
    warehouse_id: 3,
    quantity: 12,
    reorder_threshold: 25,
    last_counted_at: "2024-04-25T14:20:00Z"
  },
  {
    id: 5,
    product_id: 3,
    warehouse_id: 1,
    quantity: 5,
    reorder_threshold: 20,
    last_counted_at: "2024-04-26T11:45:00Z"
  },
  {
    id: 6,
    product_id: 3,
    warehouse_id: 2,
    quantity: 22,
    reorder_threshold: 15,
    last_counted_at: "2024-04-25T16:00:00Z"
  },
  {
    id: 7,
    product_id: 4,
    warehouse_id: 1,
    quantity: 18,
    reorder_threshold: 25,
    last_counted_at: "2024-04-26T08:30:00Z"
  },
  {
    id: 8,
    product_id: 4,
    warehouse_id: 4,
    quantity: 8,
    reorder_threshold: 20,
    last_counted_at: "2024-04-24T12:15:00Z"
  },
  {
    id: 9,
    product_id: 5,
    warehouse_id: 3,
    quantity: 3,
    reorder_threshold: 10,
    last_counted_at: "2024-04-26T13:00:00Z"
  },
  {
    id: 10,
    product_id: 5,
    warehouse_id: 4,
    quantity: 14,
    reorder_threshold: 15,
    last_counted_at: "2024-04-25T10:45:00Z"
  },
  {
    id: 11,
    product_id: 6,
    warehouse_id: 5,
    quantity: 28,
    reorder_threshold: 20,
    last_counted_at: "2024-04-26T07:20:00Z"
  },
  {
    id: 12,
    product_id: 7,
    warehouse_id: 1,
    quantity: 6,
    reorder_threshold: 15,
    last_counted_at: "2024-04-25T17:30:00Z"
  },
  {
    id: 13,
    product_id: 7,
    warehouse_id: 3,
    quantity: 19,
    reorder_threshold: 20,
    last_counted_at: "2024-04-26T14:10:00Z"
  },
  {
    id: 14,
    product_id: 8,
    warehouse_id: 2,
    quantity: 9,
    reorder_threshold: 12,
    last_counted_at: "2024-04-24T11:25:00Z"
  },
  {
    id: 15,
    product_id: 8,
    warehouse_id: 5,
    quantity: 16,
    reorder_threshold: 18,
    last_counted_at: "2024-04-26T15:00:00Z"
  }
];

module.exports = inventory;
