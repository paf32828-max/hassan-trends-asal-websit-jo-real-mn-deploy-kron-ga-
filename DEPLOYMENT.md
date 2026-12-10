# Trends حسن — Hostinger Node.js & MongoDB Deployment Guide

This project is built with **Next.js 15 App Router**, **TypeScript**, **Tailwind CSS**, and **MongoDB** compatibility, with zero dependency on any proprietary preview environment after deployment.

## 1. Environment Variables

Copy `.env.example` to `.env` (or configure directly in Hostinger's Node.js Environment Variables panel):

- `APP_URL`: Your production domain (e.g., `https://trendshasan.com`)
- `MONGODB_URI`: Your MongoDB Atlas or server MongoDB connection string
- `MONGODB_DB_NAME`: Database name (default: `trends_hasan`)
- `SESSION_SECRET`: Cryptographically random secret (`openssl rand -hex 32`)
- `ADMIN_EMAIL` & `ADMIN_PASSWORD`: Optional pre-configured admin credentials. If left blank, the first visitor to `/admin/login` can claim and hash the initial admin password into the database.

## 2. MongoDB Integration

When `MONGODB_URI` is provided, `lib/db/repository.ts` connects automatically via the official `mongodb` Node.js driver (`lib/db/mongodb.ts`) and initializes collections (`categories`, `products`, `payment_methods`, `site_settings`, `banners`, `static_pages`, `users`, `orders`, `newsletter_subscribers`, `contact_submissions`, `password_reset_requests`).

When `MONGODB_URI` is omitted, the application operates cleanly using a server-side JSON store in `./data/trends-db.json`.

## 3. Standard Production Commands (Hostinger / GitHub CI)

```bash
npm install
npm run build
npm run start
```

- Hostinger Node.js Web App settings:
  - **Node.js Version**: 20.x or 22.x
  - **Build Command**: `npm run build`
  - **Start Command**: `npm run start`
  - **Port**: `3000` (or Hostinger injected `PORT` env var)

## 4. Security Notes

- Admin authentication uses `scrypt` salted password hashing (`lib/auth.ts`) and HMAC-SHA256 signed session tokens.
- Payment account visibility (`EasyPaisa` / `SadaPay`) is enforced strictly on the server inside `getPublicPaymentMethods()`. Hidden or disabled accounts are never returned by public APIs or rendered on customer pages.
