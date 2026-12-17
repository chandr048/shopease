# ShopEase: Full Stack E-Commerce Application

A full stack e-commerce app built with **Spring Boot, React and MySQL**. Customers browse products, manage a cart, check out and pay online (Razorpay test mode). Admins manage products, categories and order status.

**Backend repository:** https://github.com/YOUR-USERNAME/shopease-backend

## Screenshots

| Products | Cart |
|---|---|
| ![Products](docs/screenshots/products.png) | ![Cart](docs/screenshots/cart.png) |

| Checkout | Orders |
|---|---|
| ![Checkout](docs/screenshots/checkout.png) | ![Orders](docs/screenshots/orders.png) |

| Admin: products | Admin: orders |
|---|---|
| ![Admin products](docs/screenshots/admin-products.png) | ![Admin orders](docs/screenshots/admin-orders.png) |

![Swagger API docs](docs/screenshots/swagger.png)

## Features

- JWT authentication with BCrypt password hashing
- Role-based access control (CUSTOMER and ADMIN)
- Product catalogue with search, category filter, sorting and pagination
- Cart with stock validation
- Checkout in a single transaction with pessimistic row locking, so concurrent orders cannot oversell stock
- Price snapshot per order item, so old orders keep the price paid
- Razorpay payments with server-side HMAC-SHA256 signature verification (safe to retry)
- Order cancellation that restores stock
- Admin dashboard for products (soft delete), categories and order status
- Global exception handling, request validation, Swagger/OpenAPI documentation
- Unit tests with JUnit 5 and Mockito

## Tech Stack

| Layer | Technologies |
|---|---|
| Backend | Java, Spring Boot, Spring Security, Spring Data JPA, Hibernate, Maven |
| Database | MySQL |
| Frontend | React, Redux Toolkit, React Router, Axios, Tailwind CSS |
| Payments | Razorpay (test mode) |
| Testing and docs | JUnit 5, Mockito, Swagger / OpenAPI |

## Architecture

Controller → Service → Repository layers, with DTOs between the API and the entities.

Entities: User, Category, Product, Cart, CartItem, Order, OrderItem.

## API overview

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Public |
| GET | `/api/products`, `/api/products/{id}`, `/api/categories` | Public |
| GET, POST, PUT, DELETE | `/api/cart`, `/api/cart/items` | Customer |
| POST, GET | `/api/orders`, `/api/orders/{id}`, `/api/orders/{id}/cancel` | Customer |
| POST | `/api/payments/orders/{id}`, `/api/payments/verify` | Customer |
| POST, PUT, DELETE | `/api/admin/products`, `/api/admin/categories` | Admin |
| GET, PUT | `/api/admin/orders`, `/api/admin/orders/{id}/status` | Admin |

Interactive docs: `http://localhost:8080/swagger-ui.html`

## Run locally

**Requirements:** JDK 21 or higher, MySQL 8, Node.js 20 or higher, and Maven (IntelliJ bundles it).

### Backend

1. Clone the backend repository and open its `pom.xml` in IntelliJ.
2. Set these environment variables in the run configuration:

   | Variable | Description |
   |---|---|
   | `DB_PASSWORD` | MySQL root password |
   | `RAZORPAY_KEY_ID` | Razorpay test key id |
   | `RAZORPAY_KEY_SECRET` | Razorpay test key secret |
   | `JWT_SECRET` | Optional, at least 32 characters |

3. Run `BackendApplication`. The database `shopease_db` is created automatically and an admin user is seeded on first start.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

### Test payments

Razorpay runs in test mode, so no real money is charged. Use card `4111 1111 1111 1111` with any future expiry date and any CVV.

## Run the tests

```bash
mvn test
```

## Author

**Chandra Sekhar Patra**: [LinkedIn](https://www.linkedin.com/in/chandra-sekhar-patra/) · [GitHub](https://github.com/chandr048)

**Live demo:** https://shopease-frontend-flax.vercel.app/
_The backend runs on a free instance, so the first request after a quiet period can take about a minute to wake up. Payments use Razorpay test mode._