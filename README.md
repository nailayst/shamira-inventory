# Shamira Daily Wear — Inventory Management System

A role-based inventory management system designed to streamline inventory operations, stock monitoring, and restock management for a fashion retail business.

## Live Demo

- Application: [Shamira Inventory](https://shamira-inventory.vercel.app)

## Project Overview

This project provides a centralized inventory management system that supports warehouse operations, stock tracking, inventory adjustments, and restock approvals through an integrated web application.

The system implements role-based access control to ensure that each user can access features according to their responsibilities.

## Tech Stack

| Technology | Purpose |
|---|---|
| React JS | Frontend development |
| Vite | Development and build tool |
| CSS | User interface styling |
| React Router | Application routing |
| Supabase | Backend services and authentication |
| PostgreSQL | Relational database |
| Vercel | Application deployment |
| Git & GitHub | Version control |

## Key Features

- Role-based authentication and authorization
- Product, category, unit, and supplier management
- Incoming and outgoing stock transactions
- Stock opname and inventory adjustments
- Real-time stock availability based on recorded transactions
- Stock mutation history
- Restock requests and approval workflow
- Role-specific dashboards
- Account profile and password management

## User Roles

| Feature | Warehouse Staff | Owner | Sales Staff |
|---|:---:|:---:|:---:|
| Dashboard | ✓ | ✓ | ✓ |
| Master Data Management | ✓ | — | — |
| Incoming Stock | ✓ | — | — |
| Outgoing Stock | ✓ | — | — |
| Stock Opname | ✓ | — | — |
| Stock Monitoring | ✓ | ✓ | — |
| Stock Mutation History | ✓ | ✓ | — |
| Restock Requests | ✓ | — | — |
| Restock Approvals | — | ✓ | — |
| Stock Availability Page | — | — | ✓ |
| Account Profile | ✓ | ✓ | ✓ |

## Database & Security

- Relational database consisting of 13 business tables.
- Supabase Authentication for user identity management.
- Row Level Security (RLS) for database access control.
- PostgreSQL functions (RPC) for transactional inventory operations.
- Stock validation and mutation history for inventory consistency.

## Application Screenshots

### Login

![Login](docs/screenshots/login.png)

### Warehouse Dashboard

![Warehouse Dashboard](docs/screenshots/dashboard-warehouse.png)

### Owner Dashboard

![Owner Dashboard](docs/screenshots/dashboard-owner.png)

### Sales Dashboard

![Sales Dashboard](docs/screenshots/dashboard-sales.png)

### Product Management

![Products](docs/screenshots/products.png)

### Supplier Management

![Suppliers](docs/screenshots/suppliers.png)

### Incoming Stock

![Incoming Stock](docs/screenshots/receivings.png)

### Outgoing Stock

![Outgoing Stock](docs/screenshots/outgoings.png)

### Stock Opname

![Stock Opname](docs/screenshots/stock-opnames.png)

### Stock Monitoring

![Stock Monitoring](docs/screenshots/stock-monitoring.png)

### Stock Mutation History

![Stock Mutations](docs/screenshots/mutations.png)

### Restock Requests

![Restock Requests](docs/screenshots/restock-requests.png)

### Restock Approvals

![Restock Approvals](docs/screenshots/restock-approvals.png)

### Stock Availability

![Stock Availability](docs/screenshots/stock-availability.png)

## Getting Started

Clone the repository:

```bash
git clone https://github.com/nailayst/shamira-inventory.git
cd shamira-inventory
npm install
```

Create a `.env` file using `.env.example` as a reference.

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_key
```

Configure the Supabase database, authentication users, RLS policies, and required PostgreSQL functions.

Start the development server:

```bash
npm run dev
```

## Project Scope

This application is an inventory management prototype. Outgoing stock transactions simulate data exchange with an external Point of Sale (POS) system without implementing a complete POS application.

## Author

**Naila Yustiara**

Information Systems Student

[GitHub Profile](https://github.com/nailayst)