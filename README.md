# NovaCart — Full-Stack E-Commerce Platform

A full-stack e-commerce storefront and admin panel built with **React 19, TypeScript, Tailwind CSS v4, Node.js, Express, and PostgreSQL**.

## Features
- **Storefront:** Category filters, live search, price sorting, and stock availability badges.
- **Cart & Test Checkout:** Slide-over cart drawer, quantity controls, and transactional PostgreSQL order placement.
- **Order Tracking:** Customer order history with live status updates (`Pending` → `Processing` → `Shipped` → `Delivered`).
- **Admin Dashboard:** Add/delete inventory products and update customer order statuses.
- **1-Click Demo Access:** Instant Demo Customer and Demo Admin login with standalone interactive fallback mode.

## Tech Stack
- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Vite
- **Backend:** Node.js, Express 5, PostgreSQL (`pg`), JWT, bcryptjs

## Demo Credentials
- **Admin:** `admin@novacart.dev` / `Admin@1234`
- **Customer:** `customer@novacart.dev` / `Customer@1234`

## Getting Started

### 1. Backend & PostgreSQL Setup
```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm start
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
