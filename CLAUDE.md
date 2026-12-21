# E-Commerce Store

## Stack
- Next.js App Router, JavaScript only (NO TypeScript)
- Tailwind CSS
- MongoDB Atlas + Mongoose
- Zod (validation), bcryptjs (passwords), jose (JWT in httpOnly cookie)

## MVP features
- Customer: browse, search and filter products, cart, checkout (Cash on Delivery), my orders
- Admin: add/edit/delete products, update order status

## Folders
- app/          -> pages
- app/api/      -> Route Handlers (backend)
- models/       -> Mongoose models
- lib/          -> db.js, auth.js, response helpers
- validators/   -> Zod schemas
- components/   -> reusable UI
- docs/database-design.md -> database design (source of truth)

## Rules
1. For a new feature, show a short plan (max 8 lines) and wait for my OK.
2. One feature at a time. No extra features. Do not touch unrelated files.
3. lib/db.js keeps ONE cached connection. Every API route calls `await connectDB()` first.
4. Models export: `mongoose.models.X || mongoose.model("X", schema)`.
5. Never trust prices from the client. Calculate order totals on the server from the database.
6. Every API route: Zod validation, try/catch, correct status code,
   response `{ success: true, data }` or `{ success: false, message }`.
7. Passwords hashed with bcryptjs, `select: false`, never returned.
8. Roles: customer, admin.
9. Secrets only in .env.local (MONGODB_URI, JWT_SECRET).
10. Prices are whole numbers in BDT.
11. Cart lives in the browser (localStorage), not in the database.
12. Keep replies short: list changed files, no long explanations.