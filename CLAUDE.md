# Job Listing and Application Portal

<!-- Claude reads this file first. These are the project rules. -->

## What we are building
A job portal with three roles:
- Job seeker: searches jobs, applies, tracks applications.
- Employer: creates a company, posts jobs, reviews applicants, updates their status.
- Admin: can block users and remove jobs.

## Tech stack
- Next.js (App Router) with JavaScript, no TypeScript
- Tailwind CSS
- No database: all data lives in an in-memory store (lib/store.js)
- Zod for validation
- bcryptjs for password hashing, jose for JWT
- Login token is stored in an httpOnly cookie
- No .env file: this is a class demo project

## Folder structure
- app/            -> pages and layouts
- app/api/        -> backend Route Handlers
- lib/store.js    -> in-memory data (users, companies, jobs, applications) + seed data
- lib/            -> other helpers (auth, response helpers)
- validators/     -> Zod schemas
- components/     -> reusable React components

## Data store (instead of a database)
- Keep all data in arrays inside lib/store.js, with simple helpers
  (findById, findMany, create, update, remove).
- Attach the store to globalThis so data survives Next.js hot reload in dev mode.
- Use crypto.randomUUID() for ids and add createdAt to every record.
- Seed data on first load: 1 admin, 1 employer with 1 company, 1 job seeker, 5 sample jobs.
  Seed passwords must be hashed with bcryptjs.
- Show the demo login credentials on the login page.
- Data resets when the server restarts. This is expected; do not add a database.

## Rules (always follow)
1. Before writing code, show a short plan and wait for my approval.
2. Build one feature at a time. Do not build extra things.
3. Every API route must have: validation, error handling, correct status code.
4. Never store plain passwords. The JWT secret is a constant in lib/auth.js,
   marked with a comment: "demo only, use an environment variable in production".
5. Protect routes by role: job_seeker, employer, admin.
6. Never return the password field in any API response.
7. API response format: { success: true, data } or { success: false, message }.
8. Add short, simple comments that explain why the code exists.
9. When done, list every file you created or changed.
10. Do not add a database, ORM, or .env file unless I ask for it.

## Commands
- npm run dev  -> start the app
- npm run lint -> check code style