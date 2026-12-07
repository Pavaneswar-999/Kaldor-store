# KALDOR Atelier

**Live Storefront:** https://kaldor-store.onrender.com/

Cold-weather winterwear storefront built with React, Vite, Tailwind CSS, Node.js, Express, and MongoDB.

## Project Structure

```text
.
├── client/                     # React + Vite frontend
│   ├── public/images/          # Static WebP lookbook and product assets
│   ├── src/
│   │   ├── components/         # RunwayHero, Header, CartDrawer, ProductCard, FooterTakeover
│   │   ├── data/               # Fallback catalog data
│   │   ├── lib/api.ts          # REST API client (uses VITE_API_URL in production)
│   │   ├── pages/              # Route views (/shop, /product/:slug, /checkout, /track, /admin)
│   │   └── stores/             # Zustand cart, auth, and wishlist state
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
└── server/                     # Express + Mongoose API
    ├── src/
    │   ├── config/
    │   │   ├── db.ts           # Mongoose connection & local embedded fallback
    │   │   └── env.ts          # Zod-validated environment config
    │   ├── middleware/         # JWT auth guards, error handler, input sanitizer
    │   ├── models/             # User, Product, Cart, Order, Newsletter schemas
    │   ├── routes/             # REST endpoints (/api/v1/*) & health checks
    │   ├── seed/
    │   │   ├── seed.ts         # CLI seed runner
    │   │   └── seedData.ts     # 18 catalog garments & 3 sample orders
    │   ├── validators/         # Zod request schemas
    │   ├── app.ts              # Express app, CORS, rate limiting, routing
    │   └── index.ts            # Bootstrap & HTTP server entry
    ├── .env.example
    └── package.json
```

## Local Development Setup

### Prerequisites
- Node.js 20+
- npm 10+
- MongoDB connection string (optional locally: if `MONGODB_URI` is unreachable in development and `ALLOW_EMBEDDED_MONGO=true`, the server boots a local embedded `mongod` stored in `server/.data/db`)

### 1. Install Dependencies

```bash
npm --prefix server install
npm --prefix client install
```

### 2. Configure Environment Files

Copy the example templates and fill in your values:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

`server/.env`:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/kaldor
JWT_SECRET=replace-with-a-random-string-at-least-16-chars
CLIENT_URL=http://localhost:5173
ALLOW_EMBEDDED_MONGO=true
```

`client/.env` (leave empty during local dev so Vite proxies `/api` to `http://127.0.0.1:5000`):
```env
VITE_API_URL=
```

### 3. Seed the Database

Populate the database with 18 products, 5 runway looks, and sample users/orders:

```bash
npm --prefix server run seed
```

### 4. Run Dev Servers

Start the backend API (`http://localhost:5000`) and frontend (`http://localhost:5173`) in separate terminals:

```bash
npm --prefix server run dev
npm --prefix client run dev
```

### 5. Build for Production

```bash
npm --prefix server run build
npm --prefix client run build
```

## Production Deployment (Render + MongoDB Atlas)

### Database (MongoDB Atlas)
1. Create a cluster in MongoDB Atlas and copy its SRV connection string (`mongodb+srv://<username>:<password>@<cluster-host>/kaldor?retryWrites=true&w=majority`).
2. Add network access (`0.0.0.0/0`) or Render outbound IPs in Atlas Network Access.
3. Run the seed once against Atlas using your local terminal (`MONGODB_URI="mongodb+srv://..." npm --prefix server run seed`) or via Render's backend **Shell** (`npm run seed`). If the Atlas `products` collection is empty on initial startup, `server/src/index.ts` also runs an initial seed automatically.

### Backend (Render Web Service)
- **Root Directory:** `server`
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm run start`
- **Health Check Path:** `/api/health`
- **Environment Variables:**
  - `NODE_ENV` = `production`
  - `MONGODB_URI` = your MongoDB Atlas SRV URI
  - `JWT_SECRET` = strong random string (`>= 16` chars)
  - `CLIENT_URL` = your deployed Render frontend URL (for example `https://kaldor-store.onrender.com`, no trailing slash required)
  - `ALLOW_EMBEDDED_MONGO` = `false`

### Frontend (Render Static Site)
- **Root Directory:** `client`
- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `dist`
- **Environment Variables:**
  - `VITE_API_URL` = your deployed Render backend URL (for example `https://kaldor-api.onrender.com`)
- **Redirect / Rewrite Rule (React Router SPA):**
  - Source: `/*`
  - Destination: `/index.html`
  - Action: `Rewrite`
