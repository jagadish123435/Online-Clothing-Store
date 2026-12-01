# Atelier Vera — Full-Stack Online Clothing Store

A complete, zero-dependency full-stack online clothing storefront featuring a Node.js REST API (`backend/`) and a responsive editorial shopping experience (`frontend/`).

## Folder Structure

```text
online-clothing-store/
├── backend/
│   ├── data/
│   │   ├── seed.js          # 10 curated garments + promo codes (WELCOME10, ATELIER20)
│   │   └── db.json          # Auto-created persistent JSON database
│   ├── src/
│   │   ├── routes/
│   │   │   ├── auth.js      # Register, login, profile (/api/auth/*)
│   │   │   ├── newsletter.js# Newsletter signup (/api/newsletter)
│   │   │   ├── orders.js    # Order placement, stock decrement & lookup (/api/orders)
│   │   │   └── products.js  # Catalog filtering, sorting & details (/api/products)
│   │   ├── auth.js          # scrypt password hashing + HMAC-SHA256 bearer tokens
│   │   ├── db.js            # Atomic JSON persistence
│   │   ├── http-utils.js    # JSON response & body parser helpers
│   │   └── server.js        # HTTP server + CORS + static fallback
│   ├── tests/
│   │   └── api.test.js      # Node built-in test suite
│   └── package.json
├── frontend/
│   ├── assets/images/       # Studio garment & editorial lookbook imagery
│   ├── css/styles.css       # Responsive editorial storefront styles
│   ├── js/
│   │   ├── api.js           # REST API client
│   │   ├── store.js         # Cart, wishlist, promo & session state
│   │   └── app.js           # UI rendering & interactions
│   ├── dev-server.js        # Standalone static dev server (port 3000)
│   ├── index.html
│   └── package.json
├── package.json
└── README.md
```

## Quick Start (Requires Node.js >= 18)

No `npm install` is required — both `backend/` and `frontend/` use built-in Node.js modules.

### Option 1: Run Backend & Frontend Together (Recommended)
Start the backend (which also serves the `frontend/` directory at `http://localhost:5000`):

```bash
cd backend
npm start
```
Open **http://localhost:5000** in your browser.

### Option 2: Run Frontend & Backend on Separate Ports
Terminal 1 (Backend API on port `5000`):
```bash
cd backend
npm start
```

Terminal 2 (Frontend server on port `3000`):
```bash
cd frontend
npm start
```
Open **http://localhost:3000** in your browser.

## Run Backend Tests
```bash
cd backend
npm test
```

## Promo Codes
- `WELCOME10` — 10% off any order
- `ATELIER20` — 20% off orders of $150+

## API Endpoints
- `GET /api/health` — Service health check
- `GET /api/products` — Filter by `category`, `gender`, `size`, `search`, `sort`
- `GET /api/products/:id` — Single garment details & live size stock
- `POST /api/promo/validate` — Validate discount codes
- `POST /api/orders` — Create order, calculate tax/shipping & decrement stock
- `GET /api/orders` — View authenticated user orders or lookup by `orderNumber` & `email`
- `POST /api/auth/register` / `POST /api/auth/login` / `GET /api/auth/me`
- `POST /api/newsletter` — Subscribe for welcome discount
