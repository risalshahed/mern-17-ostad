---
name: db-design
description: Use when designing or changing MongoDB collections or Mongoose models.
---
1. docs/database-design.md is the source of truth. Update it before changing a model.
2. For each collection list: field, type, rules (required, unique, enum, min).
3. Show relationships and indexes.
4. Use ObjectId refs for shared data (user, product).
   Embed data that belongs to one document (order items).
5. Order items store a snapshot (name, price, quantity) so old orders stay correct
   if a product changes later.
6. Every schema: `timestamps: true`.
7. Password field: `select: false`.