# StockFlow Backend API

A clean, beginner-friendly Node.js backend for B2B inventory management system focusing on low stock alerts.

## 📋 Project Overview

StockFlow is a backend API service for inventory management that provides low stock alerts across multiple warehouses. This implementation demonstrates good coding practices with a modular structure, proper error handling, and clear separation of concerns.

## 🛠 Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **JavaScript (ES6+)** - Programming language
- **Mock Data** - In-memory data storage (no database required)

## 📁 Project Structure

```
stockflow-backend/
├── src/
│   ├── controllers/
│   │   └── alertController.js     # HTTP request handlers
│   ├── services/
│   │   └── alertService.js        # Business logic layer
│   ├── routes/
│   │   └── alertRoutes.js         # API route definitions
│   ├── data/
│   │   ├── companies.js           # Mock companies data
│   │   ├── warehouses.js          # Mock warehouses data
│   │   ├── products.js            # Mock products data
│   │   ├── inventory.js           # Mock inventory data
│   │   ├── suppliers.js           # Mock suppliers data
│   │   └── sales.js               # Mock sales data
│   └── app.js                     # Main Express application
├── package.json                   # Dependencies and scripts
└── README.md                      # This file
```

## 🚀 Getting Started

### Prerequisites
- Node.js 14.0.0 or higher
- npm (comes with Node.js)

### Installation

1. Clone or download the project
2. Navigate to the project directory
3. Install dependencies:

```bash
npm install
```

### Running the Application

**Development mode (with auto-restart):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:3000`

## 📡 API Endpoints

### 1. Get Low Stock Alerts

**Endpoint:** `GET /api/companies/:company_id/alerts/low-stock`

**Description:** Returns products with low stock levels that have recent sales activity across all company warehouses.

**Parameters:**
- `company_id` (path): Company ID (required)
- `days` (query): Analysis period in days (optional, default: 30, max: 365)

**Example Request:**
```bash
curl http://localhost:3000/api/companies/1/alerts/low-stock?days=30
```

**Example Response:**
```json
{
  "alerts": [
    {
      "product": {
        "id": 1,
        "name": "Laptop Pro 15",
        "sku": "LP-15-001"
      },
      "warehouse": {
        "id": 1,
        "name": "Main Warehouse",
        "location": "New York, NY"
      },
      "stock": {
        "current_quantity": 15,
        "reorder_threshold": 20,
        "status": "CRITICAL",
        "days_until_stockout": 150
      },
      "recent_activity": {
        "sales_quantity": 2,
        "analysis_period_days": 30
      },
      "supplier": {
        "id": 1,
        "name": "TechComponents Inc.",
        "email": "orders@techcomponents.com",
        "phone": "555-0101",
        "lead_time_days": 7
      },
      "urgency": "HIGH"
    }
  ],
  "total_alerts": 1,
  "meta": {
    "company_id": 1,
    "company_name": "TechSupply Co.",
    "analysis_period_days": 30,
    "generated_at": "2024-04-29T12:00:00.000Z"
  }
}
```

### 2. Health Check

**Endpoint:** `GET /api/alerts/health`

**Description:** Health check endpoint for monitoring service status.

**Example Response:**
```json
{
  "status": "healthy",
  "service": "alerts-service",
  "timestamp": "2024-04-29T12:00:00.000Z"
}
```

### 3. Root Endpoint

**Endpoint:** `GET /`

**Description:** Returns basic API information and available endpoints.

## 🔧 Business Logic

### Alert Generation Rules

1. **Low Stock Detection:** Products where `current_quantity < reorder_threshold`
2. **Recent Sales Filter:** Only includes products with sales activity in the analysis period
3. **Multi-Warehouse Support:** Aggregates alerts across all company warehouses
4. **Days Until Stockout:** Calculated based on recent sales velocity
5. **Urgency Ranking:** Prioritizes alerts by severity and time sensitivity

### Stock Status Categories

- **OUT_OF_STOCK:** Quantity = 0
- **CRITICAL:** Quantity < reorder_threshold
- **LOW:** Quantity < reorder_threshold × 2
- **OK:** Sufficient stock

### Urgency Levels

- **CRITICAL:** Out of stock items
- **HIGH:** Critical stock or ≤ 7 days until stockout
- **MEDIUM:** 8-14 days until stockout
- **LOW:** > 14 days until stockout

## 🧪 Sample Data

The application includes mock data for:

- **3 Companies** with multiple warehouses
- **8 Products** with various SKUs and prices
- **15 Inventory records** across different warehouses
- **4 Suppliers** with product relationships
- **Recent sales orders** for analysis

## 🚨 Error Handling

The API provides proper HTTP status codes and error messages:

- `400 Bad Request`: Invalid parameters
- `404 Not Found`: Company not found
- `500 Internal Server Error`: Unexpected errors

## 🎯 Assumptions Made

1. **Data Structure:** Mock data represents realistic inventory scenarios
2. **Sales Analysis:** Recent sales indicate ongoing demand
3. **Supplier Relationships:** Each product has a primary supplier
4. **Stock Calculations:** Linear sales velocity for stockout predictions
5. **Time Periods:** Default 30-day analysis period is sufficient for most cases

## 🔮 Future Enhancements

1. **Database Integration:** Replace mock data with real database
2. **Authentication:** Add user authentication and authorization
3. **Pagination:** Handle large datasets with pagination
4. **Real-time Updates:** WebSocket integration for live alerts
5. **Advanced Analytics:** More sophisticated demand forecasting
6. **Notification System:** Email/SMS alerts for critical stock levels

## 📝 Development Notes

- **Modular Architecture:** Clear separation between routes, controllers, and services
- **Error Handling:** Comprehensive error handling with meaningful messages
- **Code Comments:** Inline documentation explaining business logic
- **Beginner Friendly:** Simple, readable code without over-engineering
- **Production Ready:** Includes security headers and logging middleware

## 🤝 Contributing

This project is designed as a learning example. Feel free to extend it with additional features or improve the existing implementation.

---

**Built with ❤️ for Backend Engineer Intern case study**
