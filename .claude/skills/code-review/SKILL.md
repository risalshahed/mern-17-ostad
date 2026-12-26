---
name: code-review
description: Use after a feature is done to check for bugs and security issues.
---
Check:
- Every protected route uses requireUser and filters by the user's id
- keywords and modelAnswer never sent before a question is answered
- Scoring only on the server in lib/evaluator.js
- Interview state checks: no double answer, no skipping, no answer after completed
- Zod validation everywhere, invalid ObjectId handled
- Password never returned, no secrets in code
- Loading, error, empty states; no double submit
Output: issues as High / Medium / Low. Fix only High unless asked.