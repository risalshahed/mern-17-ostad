---
name: frontend-feature
description: Use when building pages or components in the Next.js app.
---
1. Pages are Server Components by default. Add "use client" only for state, effects, or events.
2. Tailwind, mobile-first, clean and simple.
3. Every data fetch handles loading, error, and empty states.
4. Forms: client validation + show server error message.
5. Disable the submit button while a request is running (no double submit).
6. Reusable UI goes in components/ (QuestionCard, ScoreBadge, Navbar, etc.).
7. Redirect to /login if the user is not logged in.