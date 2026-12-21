---
name: api-endpoint
description: Use when building a Route Handler in app/api/.
---
1. File: app/api/<resource>/route.js. Export GET/POST/PATCH/DELETE.
   Dynamic route: [id]/route.js, read with `const { id } = await params`.
2. Start with `await connectDB()`.
3. Protected routes: use `requireUser(["admin"])` style helper from lib/auth.js.
   Read cookies with `await cookies()` from next/headers.
4. Validate body/query with a Zod schema from validators/.
5. Use the response helper. Status codes: 200, 201, 400, 401, 403, 404, 409, 500.
6. Invalid ObjectId -> 400, not a crash.
7. List routes: support page, limit, search, filters via searchParams.