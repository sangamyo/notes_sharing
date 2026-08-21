# Code Standards

## General

- Keep every module single-purpose. A file that creates
  tokens should not also validate sessions.
- Fix root causes — never layer workarounds on top of
  broken logic.
- Do not mix UI, business logic, and database access in
  the same file. Business logic belongs in `lib/`.
- Prefer explicit over implicit: no magic strings, no
  hardcoded values that belong in constants or enums.

## TypeScript

- Strict mode is required. `tsconfig.json` must have
  `"strict": true`.
- No `any`. Use explicit interfaces, discriminated unions,
  or `unknown` with narrowing.
- Validate and narrow all external input (request body,
  URL params, cookies) at the API boundary before passing
  to business logic. Use `zod` for schema validation.
- All Prisma query results are typed — do not cast or
  override Prisma-generated types.
- Enums for `ShareType` and `AccessType` match the Prisma
  schema exactly. Use the Prisma-generated enums in
  application code.

## Next.js (App Router)

- Default to React Server Components. Add `"use client"`
  only when the component needs browser interactivity
  (form state, event handlers).
- Route handlers live in `app/api/`. Each handler file
  exports named functions (`GET`, `POST`, `PATCH`, etc.)
  — no default exports.
- Server actions may be used for form submissions in auth
  pages. Keep them in a co-located `actions.ts` file.
- Never fetch from `app/api/` inside a Server Component —
  call `lib/` functions directly.
- Dynamic routes that need auth must verify the session in
  the route handler, not in middleware, so the logic is
  explicit and testable.

## API Routes

- Every route handler validates the request body with a
  `zod` schema before any business logic runs.
- Auth verification happens before ownership check;
  ownership check happens before any mutation.
- Consistent response shape for errors:
  ```json
  { "error": "Human-readable message", "code": "MACHINE_CODE" }
  ```
  Success responses return the resource or `{ "ok": true }`.
- HTTP status codes must be semantically correct:
  - 200 OK, 201 Created, 400 Bad Request, 401 Unauthorized,
    403 Forbidden, 404 Not Found, 410 Gone, 422 Unprocessable,
    429 Too Many Requests.
- For share-link access failures use 410 Gone (not 404) so
  clients can distinguish "never existed" from "expired/used".

## Business Logic (`lib/`)

- `lib/share-link.ts` — all share-link resolution logic:
  expiry check, one-time atomic consumption, view count
  increment, password verification.
- `lib/crypto.ts` — token generation, access-key generation.
- `lib/auth.ts` — JWT sign, verify, session cookie helpers.
- `lib/db.ts` — singleton Prisma client.
- No Prisma calls in page components or route handlers
  directly — always go through a `lib/` function.

## Styling

- Use Tailwind utility classes only — no custom CSS files
  except for global CSS variables defined in `app/globals.css`.
- No hardcoded hex color values in components. Always use
  the CSS custom property tokens defined in `ui-context.md`.
- Follow the border-radius scale in `ui-context.md` —
  do not use arbitrary `rounded-[n]` values.
- shadcn/ui components live in `components/ui/` and must
  not be hand-edited. Extend via wrapper components in
  `components/`.

## Security

- Never log or return the access key plaintext after the
  creation response. Log token IDs only.
- bcrypt rounds = 12 for both user passwords and access keys.
- JWT secret must come from `process.env.JWT_SECRET` —
  never hardcoded.
- `DATABASE_URL` must come from environment — never in code.
- Rate-limit the `/api/share/[token]/unlock` endpoint.
  On 429, include `Retry-After` in the response header.

## File Organisation

- `app/(auth)/login/`         — login page + actions
- `app/(auth)/register/`      — register page + actions
- `app/notes/new/`            — note creation page
- `app/notes/[id]/`           — note detail + revoke UI
- `app/share/[token]/`        — public share-link page
- `app/api/auth/`             — register, login, logout handlers
- `app/api/notes/`            — create note handler
- `app/api/notes/[id]/`       — get note, revoke link handlers
- `app/api/share/[token]/`    — resolve link handler (public)
- `app/api/share/[token]/unlock/` — password-unlock handler
- `lib/`                      — all business logic (no UI imports)
- `components/ui/`            — shadcn/ui primitives (do not edit)
- `components/`               — project-specific wrapper components
- `prisma/`                   — schema and migrations
