# Oceanic Treasures: API server (Express + Mongoose + MongoDB Atlas)

## Run locally
1. `npm install`
2. Copy `.env.example` to `.env` and fill in `MONGO_URI`, `JWT_SECRET`, `ADMIN_PASSWORD`.
3. `npm run seed` (4 products, admin user, sample order WOT-1042)
4. `npm run dev` (API at http://localhost:5000/api/health)

## Endpoints
| Method | Path | Access |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | public (rate limited) |
| POST | /api/auth/logout | public |
| GET / PATCH | /api/auth/me | GET returns `{ user }` or `{ user: null }`; PATCH needs sign-in |
| GET | /api/products (`?q=&category=&inStock=true`), /api/products/:id (id or slug) | public |
| POST / PUT / DELETE | /api/products, /api/products/:id | admin |
| POST | /api/checkout | guest or signed in |
| GET | /api/orders/mine | signed in |
| GET | /api/orders/:id | admin, the order's owner, or the browser that just placed it |
| GET | /api/orders, PATCH /api/orders/:id/status | admin |
| GET | /api/admin/stats | admin |

Stats shape: `totalRevenue, totalOrders, averageOrderValue, conversionRate (PLACEHOLDER 3.2), chartData [{day, value, active}] (last 7 days of revenue), bestsellers [{name, units, revenue}], recentOrders (5), plus totalProducts, lowStockCount (<10), outOfStockCount, ordersByStatus`.

## Security notes
- Prices, totals, tax and shipping are always calculated on the server from the database. The client only sends product ids and quantities.
- Stock is reserved atomically at checkout, so a unique piece can't be sold twice. It is released again if payment or order creation fails.
- Sessions are JWTs in HttpOnly cookies. Roles are read from the database on every request.
- Passwords use bcryptjs (pure JavaScript, so nothing to compile on Render).
- Payments are MOCKED. In production the server refuses checkout unless `ALLOW_MOCK_PAYMENTS=true`. Replace `src/utils/payments.js` with Stripe or PayHere before going live. PayHere is redirect-based (hash + notify_url), so it needs a small extra route.

## Deploy
- **Render:** Web Service, build `npm install`, start `npm start`. Env vars: `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`, `CLIENT_URL` (your Vercel URL).
- **Atlas:** Network Access must allow Render (use 0.0.0.0/0 and rely on a strong DB password, or Render's static outbound IPs on a paid plan).
- **Cookies across Vercel and Render:** have Vercel proxy `/api` to Render (see FRONTEND_WIRING.md). Cookies then stay first-party and work in Safari. Without this, browsers block the login cookie.
