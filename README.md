# Full E-Commerce Store

## Project Setup
```bash
npx create-next-app@latest ecommerce-store
# TypeScript: No | ESLint: Yes | Tailwind: Yes | src/: No | App Router: Yes | Import alias: default
cd ecommerce-store
npm i mongoose zod bcryptjs jose
```

## Prompts

### Prompt 1 — Database design + plan

```text
Read CLAUDE.md. Use the db-design skill to design the database for this store
with 3 collections only: users, products, orders.
Write it to docs/database-design.md (fields, relationships, indexes, business rules).
Then give me the build order for the MVP. Do not write any other code yet.
```

### Prompt 2 — MongoDB connection

```text
Create lib/db.js with a cached Mongoose connection using MONGODB_URI from .env.local.
Show a clear error if MONGODB_URI is missing.
Create app/api/health/route.js that connects and returns { success: true, data: { db: "connected" } }.
Also create lib/response.js with success and error helpers.
```

#### Test: npm run dev & then open localhost:3000/api/health in browser

### Prompt 3 — Models + seed data

```text
Use the db-design skill. Create Mongoose models in models/ exactly as in docs/database-design.md.
Create app/api/seed/route.js (GET, works only in development) that:
- deletes all products and inserts 8 sample products (use https://picsum.photos/seed/<name>/600/600 for images)
- creates a demo admin (admin@shop.com / admin123) and customer (user@shop.com / user123) if missing
```

#### Test: npm run dev & then open localhost:3000/api/seed in browser

### Prompt 4 — Auth

```text
Use the api-endpoint skill. Build auth in app/api/auth/: register, login, logout, me.
JWT with jose in an httpOnly cookie. New users get role "customer".
In lib/auth.js add getCurrentUser() and requireUser(roles).
```

### Prompt 5 — Product APIs

```text
Use the api-endpoint skill. Build product routes:
- Public: list products (search by name, filter by category, pagination), get one product
- Admin only: create, update, delete product
Add Zod schemas in validators/.
```

### Prompt 6 — Order APIs

```text
Use the api-endpoint skill. Build order routes:
- Customer: place an order with items [{ productId, quantity }] and a shipping address.
  Get prices from the database, check stock, reduce stock, save the total. Payment is Cash on Delivery.
- Customer: get my orders
- Admin: get all orders, update order status (pending, processing, shipped, delivered, cancelled)
```

### Prompt 7 — Shop frontend

```text
Use the frontend-feature skill. Build:
- Navbar (cart count, login/logout, admin link for admins)
- Home page: product grid with search and category filter
- Product details page with "Add to cart"
- Cart page (cart saved in localStorage, change quantity, remove item)
- Checkout page (shipping address form, place order)
- Login and Register pages
- My Orders page
```

### Prompt 8 — Admin panel

```text
Use the frontend-feature skill. Build admin pages under app/admin/:
- Products: table with edit/delete, and a form to add or edit a product
- Orders: list of all orders with a status dropdown
Only admins can open these pages.
```

### Prompt 9 — Review (In new session / conversation)

```text
Use the code-review skill to review the project. Fix High issues only.
```

## Clone the Github Repo
```bash
git clone https://github.com/risalshahed/mern-17-ostad.git
```

## Change to the Directory
```bash
cd mern-17-ostad
```
## Switch to the Branch
```bash
git switch module-20-ecommerce-store
```

## Install & Run the Project
```bash
npm i
npm run dev
```