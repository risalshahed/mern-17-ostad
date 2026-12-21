---
name: frontend-feature
description: Use when building pages or components in the Next.js app.
---
1. Pages are Server Components by default. Add "use client" only for state, effects, or events.
2. Tailwind, mobile-first, clean and simple.
3. Every data fetch handles loading, error, and empty states.
4. Forms: client validation + show server error message.
5. Use plain <img> for product images (no next/image config needed).
6. Reusable UI goes in components/ (ProductCard, Navbar, etc.).
7. Protect admin pages: redirect if user is not admin.