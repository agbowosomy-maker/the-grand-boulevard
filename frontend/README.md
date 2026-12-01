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

### Order Management and Tracking

The Grand Boulevard includes a customer order-tracking system and an administrator order-management interface.

**Customer features**
- View previous orders.
- View individual order details.
- Track order progress.
- View status history and timestamps.
- Cancel orders while they are still pending.
- View order items, quantities and historical prices.

**Administrator features**
- View all customer orders.
- Search orders by reference and customer details.
- Filter by order status and fulfilment method.
- View complete order information.
- Update order statuses.
- Inspect order status history.

**Order status workflow**

Pending → Confirmed → Preparing → Ready for Pickup / Out for Delivery → Delivered.

Orders can also be cancelled when permitted by the order workflow.

**Security and business rules**
- Customers can only retrieve their own orders.
- Customers can only cancel pending orders.
- Administrator endpoints require administrator permissions.
- Django validates all status transitions.
- Status changes are recorded in an order history table.
- Historical order information is preserved.

**Additional database model:** `OrderStatusHistory`.

**Administrator API endpoints**

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/orders/manage/` | List and filter orders |
| GET | `/api/orders/manage/{reference}/` | Retrieve order details |
| PATCH | `/api/orders/manage/{reference}/status/` | Update order status |
## Customer Reviews and Ratings

The Grand Boulevard includes a customer review and rating system that allows customers to share feedback about meals they have purchased.

### Customer features
- Submit ratings from one to five stars.
- Write reviews about meals from delivered orders.
- View personal review history and moderation status.
- Edit previously submitted reviews.
- Withdraw reviews.
- View approved reviews on food detail pages.
- View average ratings, total review counts and rating distributions.

### Administrator features
- View and search submitted reviews.
- Filter reviews by rating and moderation status.
- Approve or reject reviews.
- Record moderation notes.
- Track which administrator processed a review.

### Review moderation statuses
- Pending
- Approved
- Rejected
- Withdrawn

### Technical implementation
The review system uses Django REST Framework, PostgreSQL and React.

Each review belongs to a customer and a purchased order item. A unique relationship prevents multiple reviews for the same purchased item.

Only customers who own the delivered order can review its meals. Reviews must pass backend validation and administrator moderation before appearing publicly.

Editing an approved review sends it back for moderation. Withdrawing a review preserves its database record while removing it from public display.

Average ratings and review counts are calculated using approved reviews only.

### Main API endpoints

**Public**
- `GET /api/reviews/foods/{slug}/`
- `GET /api/reviews/foods/{slug}/summary/`

**Customer**
- `GET /api/reviews/`
- `POST /api/reviews/`
- `GET /api/reviews/{id}/`
- `PATCH /api/reviews/{id}/`
- `POST /api/reviews/{id}/withdraw/`
- `GET /api/orders/reviewable-items/`

**Administrator**
- `GET /api/reviews/manage/`
- `PATCH /api/reviews/manage/{id}/moderate/`

### Review eligibility and security
- Customers must be authenticated.
- Reviews must belong to the customer's own delivered orders.
- Ratings must be between one and five.
- Reviews are unique per purchased order item.
- Only approved reviews are publicly visible.
- Administrator moderation endpoints are protected by role-based permissions.
- Customers cannot edit, withdraw or view another customer's private reviews.

### Catering and Private Events

The Grand Boulevard supports separate catering and private-event
enquiry workflows.

Customers can:

- Submit catering requests for different occasions.
- Specify event dates, guest numbers and preferred locations.
- Describe menu preferences and dietary requirements.
- Submit private-event enquiries.
- Specify event purpose and setup preferences.
- Track their submitted enquiries.
- View responses and quotations from the restaurant.
- Cancel eligible enquiries.

Administrators can:

- View and search catering enquiries.
- View and search private-event enquiries.
- Filter enquiries by status.
- Update enquiry statuses.
- Provide customer-facing responses.
- Add quotation amounts and currencies.
- Keep internal administrative notes.

Enquiries are requests for consideration, not automatically
confirmed bookings or paid reservations.


## Admin Dashboard and Business Analytics

The Grand Boulevard includes an administrator dashboard that
provides a central overview of restaurant operations.

### Dashboard features

- Total orders and registered customers.
- Total and active food items.
- Reservation statistics.
- Pending and completed orders.
- Revenue and average order value.
- Revenue trends across selectable reporting periods.
- Order status breakdown.
- Reservation status breakdown.
- Popular food items ranked by ordered quantities.
- Recent orders and reservations.
- Catering and private-event enquiry totals.

### Reporting periods

The dashboard supports:

- Last 7 days
- Last 30 days
- Last 90 days
- Last 12 months

### Data and security

Dashboard figures are calculated from the application's
database through Django REST Framework API endpoints.

Dashboard access is restricted to authenticated administrators.
Revenue calculations use the project's recorded payment and
order statuses rather than hardcoded figures.

### API endpoint

GET /api/dashboard/?days=30
