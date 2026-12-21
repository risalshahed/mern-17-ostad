# Database Design (source of truth)

MongoDB Atlas + Mongoose. 3 collections: `users`, `products`, `orders`.
All schemas use `{ timestamps: true }` → `createdAt`, `updatedAt`.
All prices are whole numbers in BDT (integers, no decimals).

---

## 1. users

| Field      | Type   | Rules                                                     |
|------------|--------|-----------------------------------------------------------|
| name       | String | required, trim, min 2, max 50                             |
| email      | String | required, unique, lowercase, trim, valid email            |
| password   | String | required, min 6 (before hash), hashed with bcryptjs, `select: false` |
| role       | String | enum `["customer", "admin"]`, default `"customer"`        |
| phone      | String | optional, trim                                            |
| address    | String | optional, trim (default shipping address)                 |

---

## 2. products

| Field       | Type   | Rules                                              |
|-------------|--------|----------------------------------------------------|
| name        | String | required, trim, min 2, max 120                     |
| slug        | String | required, unique, lowercase (generated from name)  |
| description | String | required, trim                                     |
| price       | Number | required, integer, min 0 (BDT)                     |
| category    | String | required, trim, lowercase                          |
| image       | String | required (image URL)                               |
| stock       | Number | required, integer, min 0, default 0                |
| isActive    | Boolean| default `true` (hidden from shop when `false`)     |

---

## 3. orders

| Field           | Type                 | Rules                                                        |
|-----------------|----------------------|--------------------------------------------------------------|
| user            | ObjectId → `User`    | required                                                     |
| items           | [OrderItem] (embedded)| required, min 1 item                                        |
| shippingAddress | Object (embedded)    | required (see below)                                         |
| paymentMethod   | String               | enum `["COD"]`, default `"COD"`                              |
| subtotal        | Number               | required, integer, min 0 (server-calculated)                 |
| shippingFee     | Number               | required, integer, min 0, default 0 (server-calculated)      |
| total           | Number               | required, integer, min 0 (= subtotal + shippingFee)          |
| status          | String               | enum `["pending", "processing", "shipped", "delivered", "cancelled"]`, default `"pending"` |

### OrderItem (embedded, `_id: false`)

| Field    | Type                  | Rules                                     |
|----------|-----------------------|-------------------------------------------|
| product  | ObjectId → `Product`  | required (reference for linking only)     |
| name     | String                | required (snapshot at order time)         |
| price    | Number                | required, integer, min 0 (snapshot, BDT)  |
| image    | String                | optional (snapshot)                       |
| quantity | Number                | required, integer, min 1                  |

### shippingAddress (embedded, `_id: false`)

| Field   | Type   | Rules              |
|---------|--------|--------------------|
| name    | String | required, trim     |
| phone   | String | required, trim     |
| address | String | required, trim     |
| city    | String | required, trim     |

---

## Relationships

```
User 1 ──── * Order          (orders.user → users._id, ObjectId ref)
Order 1 ──── * OrderItem     (embedded array inside order)
OrderItem * ──── 1 Product   (items.product → products._id, ObjectId ref + snapshot)
```

- Users and products are shared data → **referenced** by ObjectId.
- Order items and shipping address belong to one order → **embedded**.
- Order items keep a **snapshot** (name, price, image, quantity) so old orders stay correct after a product is edited or deleted.

---

## Indexes

| Collection | Index                                  | Purpose                              |
|------------|----------------------------------------|--------------------------------------|
| users      | `{ email: 1 }` unique                  | login, no duplicate accounts         |
| products   | `{ slug: 1 }` unique                   | product detail page lookup           |
| products   | `{ name: "text", description: "text" }`| search                               |
| products   | `{ category: 1, price: 1 }`            | filter by category + price range/sort|
| orders     | `{ user: 1, createdAt: -1 }`           | "my orders", newest first            |
| orders     | `{ status: 1, createdAt: -1 }`         | admin order list filtered by status  |

---

## Business rules

1. **Roles:** `customer` (default on register) and `admin`. Only admins can create/edit/delete products and change order status.
2. **Passwords:** hashed with bcryptjs before save; `select: false`; never returned in any API response.
3. **Prices:** whole numbers in BDT. Never trust prices from the client.
4. **Order creation (server-side):**
   - Client sends only `[{ productId, quantity }]` + shippingAddress.
   - Server loads each product from DB; rejects if not found, `isActive: false`, or `stock < quantity`.
   - Server builds item snapshots and calculates `subtotal`, `shippingFee`, `total`.
   - Server decreases `stock` for each product.
5. **Payment:** Cash on Delivery only (`paymentMethod: "COD"`).
6. **Order status flow:** `pending → processing → shipped → delivered`. `cancelled` allowed only from `pending` or `processing`; when cancelled, stock is restored.
7. **Customers** can only see their own orders. Admins can see all orders.
8. **Product delete:** past orders are unaffected because items are snapshots.
9. **Cart** is stored in browser localStorage, not in the database.
