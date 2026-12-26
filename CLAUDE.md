# Text-Based Mock Interview Simulator

## Stack
- Next.js App Router, JavaScript only (NO TypeScript)
- Tailwind CSS
- MongoDB Atlas + Mongoose
- Zod (validation), bcryptjs (passwords), jose (JWT in httpOnly cookie)

## MVP features
- Register, login, logout
- Start an interview: pick a role (frontend, backend, mern), get 5 random questions
- Answer one question at a time, get a score (0-10), feedback, and the model answer
- Result page with total score and per-question breakdown
- History of my past interviews

## Folders
- app/          -> pages
- app/api/      -> Route Handlers (backend)
- models/       -> Mongoose models
- lib/          -> db.js, auth.js, response.js, evaluator.js
- validators/   -> Zod schemas
- components/   -> reusable UI
- docs/database-design.md -> database design (source of truth)

## Rules
1. For a new feature, show a short plan (max 8 lines) and wait for my OK.
2. One feature at a time. No extra features. Do not touch unrelated files.
3. lib/db.js keeps ONE cached connection. Every API route calls `await connectDB()` first.
4. Models export: `mongoose.models.X || mongoose.model("X", schema)`.
5. Every API route: Zod validation, try/catch, correct status code,
   response `{ success: true, data }` or `{ success: false, message }`.
6. Users can only see and change their OWN interviews.
7. NEVER send keywords or modelAnswer to the browser before that question is answered.
8. All scoring happens on the server, only in lib/evaluator.js (so it can be replaced by AI later).
9. Questions come from seed data. No admin panel.
10. Passwords hashed with bcryptjs, `select: false`, never returned.
11. Secrets only in .env.local (MONGODB_URI, JWT_SECRET).
12. Keep replies short: list changed files, no long explanations.
13. Use pnpm only (pnpm add, pnpm dev). Never use npm or yarn.

## Commands
- pnpm dev  -> start the app
- pnpm lint -> check code style