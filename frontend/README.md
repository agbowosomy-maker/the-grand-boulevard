# The Grand Boulevard

A full-stack restaurant management and online ordering system.

## Technology Stack

### Frontend
- React
- JavaScript
- Vite
- React Router
- Axios
- Lucide React

### Backend
- Python
- Django
- Django REST Framework

### Database
- PostgreSQL

## Project Structure

- frontend/: React application
- backend/: Django REST API

## Features

### Checkout and Order Management

The Grand Boulevard provides an authenticated checkout system that allows customers to turn their shopping baskets into restaurant orders.

**Checkout features**
- Customer contact information collection.
- Home delivery and collection options.
- Delivery address and instructions.
- Cash on delivery and cash on pickup.
- Order summaries and confirmation pages.
- Unique order references.
- Customer order history and order details.

**Backend order processing**
- Django REST Framework handles order creation.
- Food prices and availability are retrieved from the database.
- Subtotals, delivery fees and final totals are calculated server-side.
- Order creation uses database transactions.
- Food names and prices are saved as historical order-item snapshots.
- Customers can only retrieve their own orders.

**Order statuses**

Pending, Confirmed, Preparing, Ready for Pickup, Out for Delivery, Delivered and Cancelled.

**API endpoints**

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/orders/checkout/` | Submit a new order |
| GET | `/api/orders/` | Retrieve customer orders |
| GET | `/api/orders/{reference}/` | Retrieve an individual order |

**Initial payment methods:** Cash on Delivery and Cash on Pickup. Online payment integration is a future enhancement.

## Project Status

Authentication, menu catalog, shopping basket, and checkout/order management implemented.
