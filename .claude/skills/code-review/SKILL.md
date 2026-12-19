---
name: code-review
description: Use after finishing a feature to review code for bugs, security issues, missing validation, and code quality before moving on.
---

# Code Review Checklist

- [ ] Auth and role checks on every protected API route and page?
- [ ] Ownership checks (employer only touches their own data)?
- [ ] Zod validation on body, params, and query?
- [ ] try/catch and correct status codes? No crashes on bad input?
- [ ] Password never returned in any response?
- [ ] Store accessed only through lib/store.js helpers? Store attached to globalThis?
- [ ] "use client" only where needed?
- [ ] Loading, error, and empty states on every page?
- [ ] Clear names and short comments?

Output: issues as High / Medium / Low with a fix suggestion. Fix High issues if asked.