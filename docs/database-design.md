# Database Design

Source of truth for all Mongoose models. Update this file before changing a model.

MongoDB Atlas, 3 collections: `users`, `questions`, `interviews`.
Every schema uses `timestamps: true` (`createdAt`, `updatedAt`).

Shared enum, role: `frontend` | `backend` | `mern`

## 1. users

| Field | Type | Rules |
|---|---|---|
| name | String | required, trim, 2-50 chars |
| email | String | required, unique, lowercase, trim |
| password | String | required, bcryptjs hash, `select: false` |

The plain password is validated by Zod (8-72 characters, and at most 72 bytes because bcrypt ignores the rest). The schema only ever sees the hash.

## 2. questions

Filled by a seed script. Read-only for the app.

| Field | Type | Rules |
|---|---|---|
| role | String | required, enum role |
| text | String | required, trim |
| keywords | [String] | required, at least 1, lowercase, **server only** |
| modelAnswer | String | required, **server only until answered** |

`keywords` and `modelAnswer` are `select: false`, so a query must ask for them explicitly.

## 3. interviews

| Field | Type | Rules |
|---|---|---|
| userId | ObjectId | required, ref `User` |
| role | String | required, enum role |
| status | String | enum `in_progress` \| `completed`, default `in_progress` |
| currentIndex | Number | default 0, 0-5, index of the next question to answer |
| totalScore | Number | default 0, 0-50, sum of answer scores |
| answers | [Answer] | required, exactly 5, embedded |
| completedAt | Date | default null |

### Answer (embedded, `_id: false`)

All 5 entries are created when the interview starts. The remaining fields are filled when that question is answered.

| Field | Type | Rules | Set when |
|---|---|---|---|
| questionId | ObjectId | required, ref `Question` | start |
| questionText | String | required, snapshot | start |
| userAnswer | String | default null, 1-2000 chars | answered |
| score | Number | default null, 0-10 integer | answered |
| feedback | String | default null | answered |
| modelAnswer | String | default null, snapshot | answered |
| answeredAt | Date | default null | answered |

## Relationships

```
users (1) ----< (many) interviews         interviews.userId
interviews (1) ----  (5) answers          embedded
questions (1) ----< (many) answers        answers.questionId
```

- Answers are embedded because they are always read with their interview and are limited to 5.
- Text is copied into each answer, so old results stay the same if the seed data changes.

## Indexes

| Collection | Index | Used for |
|---|---|---|
| users | `{ email: 1 }` unique | login, no duplicate accounts |
| questions | `{ role: 1, text: 1 }` unique | picking by role, no duplicate questions |
| interviews | `{ userId: 1, createdAt: -1 }` | history, newest first |

## Business rules

1. **Start:** pick 5 different random questions with `$match` on role, then `$sample` of size 5. If fewer than 5 exist, return an error and create nothing. Aggregation ignores `select: false`, so `$project` only `_id` and `text`.
2. **Seed:** `GET /api/seed`, development only (404 otherwise). Deletes all questions, inserts 18 (6 per role), and creates the demo user if missing. Re-seeding gives questions new ids, so interviews still in progress can no longer be scored.
3. **Order:** only the question at `currentIndex` can be answered. No skipping and no changing an earlier answer.
4. **Scoring:** the server loads `keywords` and `modelAnswer` using `questionId`, and `lib/evaluator.js` returns `score` and `feedback`. A score sent by the browser is never accepted.
5. **Saving an answer:** one atomic update that filters on `_id`, `userId`, `status: "in_progress"` and the expected `currentIndex`. It fills the answer, adds to `totalScore` and increases `currentIndex` by 1. If nothing matches, return 409, so a double submit cannot score twice.
6. **Finish:** the update for the 5th answer also sets `status: "completed"` and `completedAt`.
7. **Unfinished interviews** stay `in_progress`, appear in history and can be continued.
8. **Ownership:** every interview query filters by `userId` from the JWT. Someone else's interview returns 404.
9. **Secrecy:** `keywords` are never sent to the browser. `modelAnswer` is sent only for answered questions. While in progress, send only answered questions and the current one.
