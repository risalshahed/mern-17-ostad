# Text Based Mock Interview Simulator

# Project Setup
```bash
# pnpm global install (once in a device)
npm i -g pnpm

pnpm create next-app@latest mock-interview
# TypeScript: No | ESLint: Yes | Tailwind: Yes | src/: No | App Router: Yes | Import alias: default
cd mock-interview
pnpm add mongoose zod bcryptjs jose
pnpm dev
```

## Prompts

### Prompt 1 — Database design
```text
Read CLAUDE.md. Use the db-design skill to design the database with 3 collections only:
users, questions, interviews. Interview answers are embedded inside the interview.
Write it to docs/database-design.md (fields, relationships, indexes, business rules).
Then give me the build order. Do not write any other code yet.
```

### Prompt 2 — MongoDB connection
```text
Create lib/db.js with a cached Mongoose connection using MONGODB_URI from .env.local.
Show a clear error if MONGODB_URI is missing.
Create lib/response.js with success and error helpers.
Create app/api/health/route.js that returns { success: true, data: { db: "connected" } }.
```

#### Test: localhost:3000/api/health

### Prompt 3 — Models + seed data
```text
Use the db-design skill. Create the Mongoose models in models/ exactly as in docs/database-design.md.
Create app/api/seed/route.js (GET, works only in development) that:
- deletes all questions and inserts 18 interview questions (6 each for frontend, backend, mern),
  each with 4-6 keywords and a short model answer (1-2 sentences)
- creates a demo user (demo@interview.com / demo123) if missing
```

#### Test: localhost:3000/api/seed

### Prompt 4 — Auth
```text
Use the api-endpoint skill. Build auth in app/api/auth/: register, login, logout, me.
JWT with jose in an httpOnly cookie.
In lib/auth.js add getCurrentUser() and requireUser().
```

### Prompt 5 — Start + get interview
```text
Use the api-endpoint skill. Build:
1. POST /api/interviews with { role }: pick 5 random questions for that role,
   create an interview (status "in_progress", currentIndex 0), return its id.
2. GET /api/interviews/[id]: return the interview. Do NOT include keywords or
   modelAnswer for questions that are not answered yet.
3. GET /api/interviews: list my interviews (newest first) with role, status, total score, date.
```

### Prompt 6 — Answer + scoring
```text
Use the api-endpoint skill. Build:
1. lib/evaluator.js: evaluate(answer, keywords) returns { score (0-10), matched, missing, feedback }.
   Ignore case. If the answer is shorter than 20 characters, score 0 with feedback "Too short".
2. POST /api/interviews/[id]/answer with { answer }: answer the CURRENT question only.
   Return 409 if the interview is completed. Save the result, move to the next question,
   and mark the interview "completed" after the last one.
   Return the score, feedback, matched, missing, and modelAnswer for that question.
```

### Prompt 7 — Interview frontend
```text
Use the frontend-feature skill. Build:
- Login and Register pages (show the demo login on the login page)
- Navbar with logout
- Dashboard (home): pick a role and start an interview, plus my interview history
- Interview page: show "Question 2 of 5", the question, a textarea, and a Submit button.
  After submit, show the score, feedback, missing keywords, and model answer, then a Next button.
  If the page is refreshed, continue from the current question.
```

### Prompt 8 — Result page
```text
Use the frontend-feature skill. Build the result page for a completed interview:
total score out of 50, and for each question: question, my answer, score, and model answer.
Add a "Try again" button that starts a new interview with the same role.
```

### Prompt 9 — Review (In a new session / conversation)
```text
Use the code-review skill to review the project. Fix High issues only.
```