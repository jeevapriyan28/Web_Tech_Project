# Online Food Ordering System

A full-stack web application for online food ordering with a responsive frontend, Node.js backend, and MongoDB database.

## Features

- **Frontend**: 
  - Responsive menu page with Bootstrap cards
  - Category filtering
  - Shopping cart functionality
  - Order tracking
  - Modern, user-friendly interface

- **Backend**:
  - RESTful API with Node.js and Express
  - Order processing
  - Customer management
  - Food item management

- **Database**:
  - MongoDB for storing food items, orders, and customer data
  - Mongoose ODM for data modeling

- **Admin Panel**:
  - Manage food items (CRUD operations)
  - View and update order status
  - View statistics and analytics

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas account)
- npm or yarn

## Installation

1. Clone or download this repository

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
   - Copy `.env.example` to `.env`
   - Update `MONGODB_URI` if using a remote MongoDB instance

4. Start MongoDB:
   - If using local MongoDB, make sure MongoDB is running on your system
   - If using MongoDB Atlas, update the connection string in `.env`

5. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

6. Open your browser and navigate to:
   - Main application: `http://localhost:3000`
   - Admin panel: `http://localhost:3000/admin`

## Project Structure

```
.
├── server.js              # Main server file
├── models/                # MongoDB models
│   ├── Food.js
│   ├── Order.js
│   └── Customer.js
├── routes/                # API routes
│   ├── foods.js
│   ├── orders.js
│   ├── customers.js
│   └── admin.js
├── public/                # Frontend files
│   ├── index.html         # Main menu page
│   ├── admin.html         # Admin panel
│   ├── app.js             # Frontend JavaScript
│   ├── admin.js           # Admin panel JavaScript
│   └── styles.css         # Custom styles
├── package.json
└── README.md
```

## API Endpoints

### Food Items
- `GET /api/foods` - Get all available food items
- `GET /api/foods/:id` - Get food item by ID
- `GET /api/foods/category/:category` - Get foods by category

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders` - Get all orders
- `GET /api/orders/:id` - Get order by ID
- `GET /api/orders/customer/:email` - Get orders by customer email
- `PATCH /api/orders/:id/status` - Update order status

### Customers
- `GET /api/customers` - Get all customers
- `GET /api/customers/:email` - Get customer by email

### Admin
- `GET /api/admin/foods` - Get all foods (including unavailable)
- `POST /api/admin/foods` - Create new food item
- `PUT /api/admin/foods/:id` - Update food item
- `DELETE /api/admin/foods/:id` - Delete food item
- `GET /api/admin/orders` - Get all orders
- `GET /api/admin/stats` - Get statistics

## Usage

### For Customers:
1. Browse the menu and filter by category
2. Add items to cart
3. View cart and adjust quantities
4. Checkout with customer information
5. Track orders using email address

### For Admins:
1. Access admin panel at `/admin`
2. Add, edit, or delete food items
3. View all orders and update order status
4. View statistics and analytics

## Technologies Used

- **Frontend**: HTML5, CSS3, Bootstrap 5, JavaScript (ES6+)
- **Backend**: Node.js, Express.js
- **Database**: MongoDB, Mongoose
- **Icons**: Bootstrap Icons

## License

ISC

## Contributing

Feel free to submit issues and enhancement requests!

