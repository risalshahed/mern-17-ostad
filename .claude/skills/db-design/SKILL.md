---
name: db-design
description: Use when designing or changing MongoDB collections or Mongoose models.
---
1. docs/database-design.md is the source of truth. Update it before changing a model.
2. For each collection list: field, type, rules (required, unique, enum, default).
3. Show relationships and indexes.
4. Embed small lists that are always read together (interview answers).
   Use ObjectId refs for shared data (user, question).
5. Store a snapshot of the question text inside each answer.
6. Every schema: `timestamps: true`. Password field: `select: false`.