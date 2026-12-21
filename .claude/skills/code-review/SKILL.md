---
name: code-review
description: Use after a feature is done to check for bugs and security issues.
---
Check:
- Auth and role checks on protected routes and pages
- Zod validation everywhere, invalid ObjectId handled
- Prices and totals calculated on the server
- Stock checked before an order
- Password never returned, no secrets in code
- connectDB() called in every API route
- Loading, error, empty states
Output: issues as High / Medium / Low. Fix only High unless asked.