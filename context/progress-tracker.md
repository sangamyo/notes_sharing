# Progress Tracker

Update this file after every meaningful implementation change.

## Current Phase

- Unit 9: README - complete

## Current Goal

- All planned POC units are complete. Configure PostgreSQL and run the first
  migration before manual end-to-end testing.

## Completed

- Unit 1: Initialized Next.js 14 with TypeScript, Tailwind CSS, and the
  App Router.
- Unit 1: Initialized shadcn/ui and added the required generated primitives.
- Unit 1: Added Prisma with a PostgreSQL datasource and `lib/db.ts` singleton.
- Unit 1: Added `.env.example` and global UI color tokens.
- Unit 2: Defined the User, Note, and ShareLink models plus ShareType and
  AccessType enums. Initial PostgreSQL migration applied successfully.
- Unit 3: Added jose JWT sessions in an HttpOnly cookie, bcrypt password
  hashing, auth endpoints, and register/login pages.
- Unit 4: Added the authenticated note-creation form and one-time share URL
  and access-key result display.
- Unit 5: Added owner-only note detail, explicit 403 ownership enforcement,
  and share-link revocation controls.
- Unit 6: Added public share-link UI and ensured password-protected GET
  responses expose no note content before unlocking.
- Unit 7: Added bcrypt access-key verification, a five-attempt per-token/IP
  in-memory rate limit, unlock endpoint, and password form.
- Unit 8: Audited endpoint status codes and atomic operations; polished share
  error states for invalid versus expired, revoked, or used links.
- Unit 9: Added setup, schema, security, expiry, revocation, race-condition,
  scaling, and brute-force protection documentation.

## In Progress

- None.

## Next Up

- Conduct browser-based end-to-end verification against the configured local
  PostgreSQL database.

## Open Questions

- Session strategy: jose JWT in an HttpOnly cookie. Chosen for the stateless,
  explicit session model described in the architecture.
- Rate limiting: upstash/ratelimit (requires Redis) vs in-memory
  sliding window. In-memory is acceptable for POC; if Redis is
  available in deployment, prefer upstash.
- Note content: plain `<textarea>` for POC — no rich text.
  Confirmed out of scope.

## Architecture Decisions

- PostgreSQL via Prisma chosen over MongoDB per task preference.
- One-time link safety: atomic conditional UPDATE with
  `usedAt IS NULL` guard, not application-level lock.
  See `architecture.md` Race-Condition Handling section.
- View count: SQL `viewCount + 1` atomic increment, not
  read-then-write. See `architecture.md` View Count section.
- Access key: shown once, bcrypt-hashed before storage,
  plaintext never persisted. See `architecture.md` Share Link
  & Key Generation section.
- shadcn/ui chosen for UI components — aligns with the task's
  stated stack requirement.

## Session Notes

- `.env` must define: `DATABASE_URL`, `JWT_SECRET` (or
  `SESSION_SECRET` if using iron-session), `NEXTAUTH_URL`
  (if applicable).
- The initial migration has been applied to the configured local PostgreSQL
  database. Run `prisma migrate dev` after future schema changes.
- The share link token is returned to the client only once
  (at note creation). The `/notes/[id]` page must query the
  ShareLink table to reconstruct the full URL for display.
- Access key plaintext: return in the create-note API response
  body ONLY. Never store, never log, never return again.
