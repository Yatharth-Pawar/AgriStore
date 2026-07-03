# AgriStore — Full Stack

Agricultural e-commerce with real Spring Boot backend, PostgreSQL, OTP auth, admin product upload, delivery maps, and payments.

## Architecture

| Layer | Tech |
|-------|------|
| Frontend | React 19 + TanStack Start + Tailwind + shadcn (this folder) |
| Backend | Spring Boot 3.3 + JWT (`../AgriStore/backend`) |
| Database | PostgreSQL 16 |
| Cache | Redis 7 |
| Images | Cloudinary (placeholder URL when not configured) |
| Maps | Leaflet + OpenStreetMap + Nominatim geocoding on order create |
| Payments | Razorpay (mock capture when keys not set) |

## Quick start

### 1. Start backend + database

```bash
docker compose up -d
```

This starts Postgres, Redis, and the Spring Boot API on **http://localhost:8080**.

On first run, the backend seeds demo data automatically.

### 2. Configure frontend

Copy env file (already included as `.env.local`):

```
VITE_API_BASE_URL=http://localhost:8080
```

### 3. Run frontend

```bash
npm install
npm run dev
```

Open **http://localhost:5173**

## Demo accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@agristore.in | Admin@123 |
| Customer | customer@agristore.in | Customer@123 |
| Delivery | delivery@agristore.in | Delivery@123 |

## OTP login

1. Go to `/login` → **OTP** tab
2. Enter a 10-digit mobile number → **Send OTP**
3. In dev mode, OTP is printed in the **backend console** (SMS provider: console)
4. Enter OTP → signed in as customer (auto-registers if new)

## Serviceable pincodes (checkout)

`411001`, `411002`, `400001`, `110001`

## Features (all real — no mock data)

- **Storefront**: categories, search, product variants, cart
- **Auth**: email/password + phone OTP with JWT
- **Checkout**: pincode check, COD / Razorpay, geocoded delivery address
- **Orders**: persistent in PostgreSQL, invoice PDF download
- **Admin**: dashboard, product list + **create with image upload**, orders, inventory, assign delivery
- **Delivery**: assigned orders, Leaflet map with real coordinates, status updates

## API docs

Backend Swagger UI: **http://localhost:8080/swagger-ui.html**

## Production env

Set in backend:

- `CLOUDINARY_*` — real image uploads
- `RAZORPAY_*` — live payments
- `JWT_SECRET` — strong 256-bit secret
- Use Neon/Supabase for PostgreSQL, Upstash for Redis

## Project layout

```
agristore-your-smart-farm-market-main/   ← Frontend (this repo)
../AgriStore/backend/                    ← Spring Boot API
docker-compose.yml                       ← Local infra
```
