---
name: frontend-feature
description: Use when building pages or components in the Next.js app (forms, lists, dashboards, filters).
---

# Frontend Feature (Next.js App Router)

1. First show the plan: which pages (app/...), which components, where state lives.
2. Pages are Server Components by default. Add "use client" only to components
   that need state, effects, or event handlers (forms, filters, buttons).
3. Tailwind CSS, mobile-first, responsive.
4. Every data fetch handles 3 states: **loading, error, empty**.
5. Forms: client-side validation + show server error messages.
6. Protect pages by role: check the current user (from lib/auth.js) and redirect
   if not logged in or wrong role.
7. Put reusable UI in components/ (JobCard, StatusBadge, Navbar, etc.).
8. Use next/link for navigation and next/navigation (useRouter) for redirects.