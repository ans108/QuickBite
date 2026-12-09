# QuickBite — MERN Stack Food Ordering System

A Domino's-inspired, mobile-first MERN food ordering web application built with **React (Vite) + Tailwind CSS + Leaflet** (`client/`) and **Node.js + Express + Mongoose** (`server/`), configured for **Vercel** deployment.

## Features
- **Crisp Domino's-Inspired Light UI**: Pure white background, `#0078AE` primary blue, `#E31837` crimson accents, sticky category navigation, promo carousel, and 3-column horizontal menu cards.
- **Item Customization Modal**: Required option/size selector, character-counted kitchen instructions (`0/200`), and dynamic PKR (`Rs.`) pricing.
- **Delivery / Pickup & Interactive Leaflet Map**: Toggle between Delivery and Store Pickup, or pin delivery locations using OpenStreetMap + browser Geolocation (`LOCATE ME`).
- **Slide-Over Cart & COD Checkout**: Live item count pill, promo voucher codes (`QUICK20`, `WELCOME200`), and Cash on Delivery checkout.
- **5-Stage Live Order Tracker (`/track/:orderId`)**: Real-time 5-second polling across `Order Placed` → `Prep` → `Bake` → `Quality Check` → `Out for Delivery` → `Delivered`.
- **Full Admin Dashboard (`/admin` & `/admin/orders`)**: KPI revenue/order stats, full Menu CRUD with inline Quick Price Edit, Live Order stage advancement, and Promo Voucher management.

## Local Setup

### 1. Backend (`server/`)
```bash
cd server
cp .env.example .env   # Add your MongoDB Atlas URI and JWT_SECRET
npm install
npm run seed           # Seeds Admin, Customer, 26 Menu Items & Vouchers
npm run dev
```
> **Note:** If you don't have a local MongoDB daemon or Atlas URI configured yet, you can test locally with an in-memory MongoDB server by setting `USE_MEMORY_DB=true` (leaving `MONGODB_URI` blank).

### 2. Frontend (`client/`)
```bash
cd client
cp .env.example .env
npm install
npm run dev
```

## Demo Accounts (after `npm run seed`)
- **Admin:** `admin@quickbite.pk` / `admin123`
- **Customer:** `user@quickbite.pk` / `user123`
- **Promo Codes:** `QUICK20` (20% off), `WELCOME200` (Rs. 200 off orders >= Rs. 800)

## Vercel Deployment
- Deploy `server/` as a Vercel project (uses `server/vercel.json`, exports `app` from `server/index.js`). Set `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`, and `CLIENT_URL`.
- Deploy `client/` as a Vercel project (uses `client/vercel.json` SPA rewrites). Set `VITE_API_URL=https://<your-server-domain>/api`.
