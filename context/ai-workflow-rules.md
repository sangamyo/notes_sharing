# AI Workflow Rules

## Approach

Build this project incrementally using a spec-driven workflow.
The six context files define what to build, how to build it,
and what the current build state is. Always implement against
these specs. Do not infer or invent behavior that is not
defined in the context files.

This is a POC submission that will be evaluated on whether the
developer can explain and modify their own code. Every
implementation decision must be explainable. Avoid clever
abstractions — write clear, direct code.

## Scoping Rules

- Work on one unit at a time. Do not begin the next unit
  before the current one is verified.
- Make the smallest change that produces a verified result.
  Do not pre-build infrastructure for future units.
- Do not combine UI changes, database changes, and business
  logic changes in a single implementation step.
- Do not install packages that are not needed by the
  current unit, even if they will be needed later.

## Build Order

Follow this sequence. Do not reorder without updating this file.

1. **Project scaffold** — Next.js + TypeScript + Tailwind + shadcn/ui init,
   Prisma setup, `.env` structure, `lib/db.ts` singleton.
2. **Database schema** — Prisma schema with User, Note, ShareLink
   models. Run first migration.
3. **Auth — register + login** — `/api/auth/register`, `/api/auth/login`,
   `/api/auth/logout` handlers; JWT helpers in `lib/auth.ts`; bcrypt
   password hashing; `/register` and `/login` pages.
4. **Note creation** — `/api/notes` POST handler; `/notes/new` page
   with form; share link + access key generation in `lib/crypto.ts`;
   result display page showing the share URL and (if applicable)
   the access key.
5. **Note detail + revoke** — `/api/notes/[id]` GET handler (owner only);
   `/api/notes/[id]/revoke` PATCH handler; `/notes/[id]` page showing
   note info, view count, and revoke button.
6. **Share link resolution — public** — `lib/share-link.ts`
   `resolveShareLink()` function with all validation (expiry, revoked,
   one-time atomic consumption, view count increment);
   `/api/share/[token]` GET handler; `/share/[token]` page for
   public links.
7. **Share link resolution — password-protected** —
   `/api/share/[token]/unlock` POST handler with password verification
   and rate limiting; password form UI on `/share/[token]` for
   password-protected links.
8. **Edge case polish** — all error states visible in the UI
   (expired, revoked, already-used, invalid, wrong password,
   rate-limited); verify all status codes are correct.
9. **README** — setup instructions, schema diagram, flow documentation,
   answers to the three scalability questions.

## When to Split Work

Split an implementation step if it tries to combine:

- Database schema changes and UI rendering in the same step.
- Business logic in `lib/` and route handler wiring in `app/api/`
  in the same step, unless the logic is trivial (< 20 lines).
- Two unrelated API routes.
- Authentication logic and feature logic.

If a step cannot be end-to-end verified with a manual test or
`console.log` before moving on, split it further.

## Handling Missing Requirements

- Do not invent product behavior not defined in the context files.
- If a requirement is ambiguous (e.g., "what does the note detail
  page show to non-owners?"), add it as an open question in
  `progress-tracker.md` and resolve it before implementing
  the affected unit.
- If a package choice has multiple valid options, use the one
  listed in `architecture.md`. Do not substitute.

## Protected Files

Do not modify unless explicitly instructed:

- `components/ui/*` — generated shadcn/ui components. Extend
  via wrapper components in `components/` only.
- `prisma/migrations/*` — never hand-edit migration files.
  Use `prisma migrate dev` to generate new migrations.

## Security Checklist (verify per unit)

- No secrets in source code — all from `process.env`.
- No access key plaintext stored or logged after the create response.
- Auth check before ownership check before mutation on every
  protected route.
- Rate limit applied to the unlock endpoint.
- bcrypt rounds = 12.

## Keeping Docs in Sync

Update the relevant context file immediately when:

- A new database column or model is added (update `architecture.md`).
- A new `lib/` function is created (note it in `architecture.md`
  System Boundaries).
- A package is added that changes the stack (update `architecture.md`
  Stack table).
- A code pattern is established that should be followed everywhere
  (add to `code-standards.md`).

## Verification Checklist Before Moving to the Next Unit

1. The feature works end-to-end via manual test in the browser.
2. All HTTP status codes match the spec in `code-standards.md`.
3. No TypeScript errors (`npx tsc --noEmit` passes).
4. No `any` introduced.
5. No Prisma calls outside of `lib/` files.
6. `npm run build` passes.
7. `progress-tracker.md` is updated to reflect completed work
   and the next unit to build.
