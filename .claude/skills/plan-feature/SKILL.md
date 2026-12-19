---
name: plan-feature
description: Use when starting any new feature or module. Produces a clear plan (user stories, scope, tasks, risks) BEFORE writing code.
---

# Plan a Feature

Before writing code, give a plan in this format:

1. **Goal** — what this feature solves (1-2 lines)
2. **User stories** — "As a <role>, I want <action>, so that <benefit>"
3. **Scope** — what is included, and what is out of scope
4. **Data impact** — which arrays/fields in lib/store.js are used or changed
5. **API list** — method, path (app/api/...), role, short description
6. **UI list** — which pages (app/...) and components are needed
7. **Task breakdown** — small ordered steps
8. **Edge cases & risks** — what could go wrong

Rules:
- Do not write code until the user approves the plan.
- If a requirement is unclear, ask at most 3 questions.