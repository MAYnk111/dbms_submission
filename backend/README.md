# Apex Marketplace Backend

Production-ready Express backend using **Node.js + MySQL (mysql2)** for a full-stack eCommerce app.

## Features

- JWT authentication with buyer/seller roles
- bcrypt password hashing
- Seller product CRUD
- Buyer cart operations
- Checkout with COD, UPI, and CARD
- Order history for buyer and seller dashboards
- INR currency metadata in API responses
- Stock validation, stock reduction, and cart clear on checkout

## Folder Structure

- `config` - MySQL connection pool
- `controllers` - route business logic
- `middleware` - auth, role, and error handlers
- `routes` - API route definitions
- `sql` - schema script
- `utils` - shared helpers

## Setup

1. Install dependencies:
   - `cd backend`
   - `npm install`
2. Create env file:
   - copy `.env.example` to `.env`
3. Create database/tables:
   - run `sql/schema.sql` in MySQL
4. Start backend:
   - development: `npm run dev`
   - production: `npm start`

## Environment Variables

- `PORT`
- `DB_HOST`
- `DB_PORT`
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `CORS_ORIGIN`

## API Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`

### Products

- `GET /api/products`
- `GET /api/products/:id`
- `POST /api/products` (seller only)
- `PUT /api/products/:id` (seller only)
- `DELETE /api/products/:id` (seller only)

### Cart

- `GET /api/cart/:userId` (buyer only)
- `POST /api/cart` (buyer only)
- `PUT /api/cart/:id` (buyer only)
- `DELETE /api/cart/:id` (buyer only)

### Orders

- `POST /api/orders` (checkout)
- `GET /api/orders/user/:userId` (buyer only)
- `GET /api/orders/seller/:sellerId` (seller only)

## Payment Status Logic

- `COD` => `PENDING`
- `UPI` => `PAID`
- `CARD` => `PAID`

## Standard Response Shape

```json
{
  "success": true,
  "message": "...",
  "data": {}
}
```
