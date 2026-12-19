---
name: api-endpoint
description: Use when building or modifying a backend API Route Handler in app/api/ (validation, auth, role checks).
---

# API Route Handler (Next.js App Router)

For every endpoint:
1. **File**: app/api/<resource>/route.js, export async GET/POST/PATCH/DELETE functions.
   Dynamic routes: app/api/<resource>/[id]/route.js — read params with `const { id } = await params`.
2. **Auth**: use a helper from lib/auth.js (e.g. `requireUser(request, ["employer"])`)
   at the top of the handler. Read cookies with `await cookies()` from next/headers.
3. **Validation**: Zod schema in validators/. Validate body and query params.
4. **Data**: use helpers from lib/store.js only.
5. **Response**: use the response helper so the format is always
   `{ success: true, data }` or `{ success: false, message }`.
6. **Status codes**: 200, 201, 400, 401, 403, 404, 409, 500. Wrap logic in try/catch.
7. **List endpoints**: support page, limit, search, and filters via searchParams.
8. **Ownership**: an employer can only change their own company, jobs, and applicants.
9. Never return the password field.

At the end, give 2-3 example requests (success + error) the user can try.