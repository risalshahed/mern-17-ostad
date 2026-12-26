---
name: api-endpoint
description: Use when building a Route Handler in app/api/.
---
1. File: app/api/<resource>/route.js. Export GET/POST/PATCH/DELETE.
   Dynamic route: [id]/route.js, read with `const { id } = await params`.
2. Start with `await connectDB()`.
3. Protected routes: `const user = await requireUser()` from lib/auth.js.
   Read cookies with `await cookies()` from next/headers.
4. Ownership: always filter by the logged-in user's id.
5. Validate body/query with a Zod schema from validators/.
6. Use the response helper. Status codes: 200, 201, 400, 401, 403, 404, 409, 500.
7. Invalid ObjectId -> 400. Wrong interview state -> 409.
8. Never include keywords or modelAnswer for unanswered questions.