---
name: data-store
description: Use when adding or changing data, fields, or seed data in the in-memory store (lib/store.js). There is no database in this project.
---

# In-Memory Data Store

There is NO database. All data lives in lib/store.js.

Rules:
1. Keep data in arrays: users, companies, jobs, applications.
2. Attach the store to globalThis so data survives Next.js hot reload:
   `globalThis.__store ??= { users: [], ... }`
3. Every record gets `id` (crypto.randomUUID()) and `createdAt`.
4. Link records by id (e.g. job.companyId, application.jobId, application.applicantId).
5. Use helper functions (findById, findMany, create, update, remove).
   Route handlers must use these helpers, not edit arrays directly.
6. Seed data only once (when the store is empty). Seed passwords hashed with bcryptjs.
7. Before adding a new field, explain why it is needed.
8. Never add a database, ORM, or .env file.

Field reference:
- users: name, email (unique, lowercase), password (hashed), role, isActive
- companies: ownerId, name, description, location, website
- jobs: companyId, postedBy, title, description, skills[], location,
  jobType (full_time | part_time | contract | internship | remote),
  experienceLevel (entry | mid | senior), salaryMin, salaryMax, deadline, status (open | closed)
- applications: jobId, applicantId, coverLetter,
  status (pending | reviewed | shortlisted | rejected | hired)