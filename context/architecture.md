# Architecture Context

## Stack

| Layer       | Technology                         | Role                                           |
| ----------- | ---------------------------------- | ---------------------------------------------- |
| Framework   | Next.js 14 (App Router) TypeScript | Full-stack framework; pages + API route handlers |
| UI          | Tailwind CSS + shadcn/ui           | Styling and accessible component primitives    |
| Auth        | Custom JWT (jose)                  | Stateless session; no third-party auth service |
| ORM         | Prisma                             | Type-safe DB access; migration management      |
| Database    | PostgreSQL                         | Primary data store for all entities            |
| Crypto      | Node.js `crypto` module            | Token and access-key generation                |
| Hashing     | bcryptjs                           | Access key hashing before storage              |
| Rate limit  | upstash/ratelimit or in-memory     | Brute-force protection on password attempts    |

## System Boundaries

- `app/(auth)/`          — Login and register pages + their server actions
- `app/notes/`          — Note creation page (`/new`) and note detail page (`/[id]`)
- `app/share/`          — Public share-link access page (`/[token]`)
- `app/api/`            — All API route handlers; no business logic in page components
- `lib/`                — Pure business logic: token generation, key hashing,
                          expiry checks, share-link resolution, view-count update
- `lib/db.ts`           — Single Prisma client instance (singleton)
- `lib/auth.ts`         — Session creation, validation, and user extraction helpers
- `prisma/schema.prisma`— Single source of truth for the data model

## Storage Model

- **PostgreSQL (via Prisma)**: All application data — users, notes,
  share links, access keys (hashed), view counts, used/revoked flags,
  expiry timestamps.
- **No file storage**: Note content is plain text stored in the database.
- **No cache layer**: Atomic SQL operations handle concurrency; no Redis
  required at POC scale.

## Auth and Access Model

- Every user registers with email + hashed password (bcryptjs, 12 rounds).
- JWT sessions use `jose`, are signed with `JWT_SECRET`, and are stored in an
  HttpOnly, SameSite=Lax cookie for seven days.
- On login, the server issues a signed JWT stored in an HttpOnly cookie
  (max-age 7 days).
- All `/api/notes/*` mutation routes verify the JWT and extract `userId`
  before any logic runs.
- A note is owned by exactly one user (`userId` FK on the `Note` table).
- Only the note owner can view the note detail page (`/notes/[id]`) or
  revoke the share link.
- `/share/[token]` is publicly accessible (no login required) but subject
  to share-link rules.

## Share Link & Key Generation

- **Token**: `crypto.randomBytes(32).toString('hex')` — 64-char hex,
  stored on the `ShareLink` row.
- **Access key** (password-protected only): `crypto.randomBytes(16).toString('hex')`
  — 32-char hex shown once to the owner, then hashed with bcryptjs and
  stored in `ShareLink.keyHash`. The plaintext is never persisted.

## Expiry Logic

- **Time-based**: `ShareLink.expiresAt` is set to the user-chosen datetime.
  On every access attempt, the server checks `expiresAt < now()` in SQL
  and rejects with 410 if expired.
- **One-time**: `ShareLink.maxUses = 1`. Consumed via atomic UPDATE (see
  Race Conditions below). After consumption `usedAt` is set.

## Race-Condition Handling for One-Time Links

Use a single atomic UPDATE that only succeeds if the link is still unused:

```sql
UPDATE "ShareLink"
SET "usedAt" = NOW(), "viewCount" = "viewCount" + 1
WHERE "token" = $1
  AND "usedAt" IS NULL
  AND "revokedAt" IS NULL
  AND "expiresAt" > NOW()
  AND "shareType" = 'ONE_TIME'
RETURNING id;
```

If `RETURNING` yields 0 rows, the link was already used, revoked, or
expired. The Prisma equivalent uses `updateMany` with `where` guards and
checks `count` on the result. This guarantees exactly-once semantics
without application-level locking.

## View Count — Atomic Increment

Never read then write. Always use:

```sql
UPDATE "ShareLink"
SET "viewCount" = "viewCount" + 1
WHERE "token" = $1;
```

In Prisma: `prisma.shareLink.update({ data: { viewCount: { increment: 1 } } })`.
This is a single atomic operation at the database level.

## Rate Limiting on Password Attempts

- Track attempts per token per IP using an in-memory sliding window
  (or upstash/ratelimit if Redis is available).
- Max 5 attempts per token per 15 minutes.
- On limit exceeded return 429 with `Retry-After` header.
- Wrong password attempts are never counted as views.

## Invariants

1. **Auth before mutation**: Every API route that creates, modifies, or
   revokes a note or share link must verify the JWT and confirm the
   requesting user owns the target resource before executing any write.
2. **Atomic one-time consumption**: A one-time link must be consumed via
   a single conditional UPDATE with a guard on `usedAt IS NULL`. No
   application-level read-check-then-write pattern is permitted.
3. **Atomic view count**: View count increments must use SQL `viewCount + 1`
   — never `SELECT viewCount`, then `UPDATE viewCount = count + 1`.
4. **Hashed secrets**: The access key plaintext is shown to the owner
   exactly once and never stored. Only the bcrypt hash is persisted.
5. **No content on failed access**: If a share link is expired, revoked,
   already used, or receives a wrong password, the server must return
   an error response with zero note content in the body.
6. **Owner-only revoke**: The revoke endpoint must verify that the
   authenticated user's `userId` matches the note's `userId` before
   setting `revokedAt`.

## Database Schema (Prisma)

```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  password  String   // bcrypt hash
  notes     Note[]
  createdAt DateTime @default(now())
}

model Note {
  id        String      @id @default(cuid())
  title     String
  content   String
  userId    String
  user      User        @relation(fields: [userId], references: [id])
  shareLink ShareLink?
  createdAt DateTime    @default(now())
}

model ShareLink {
  id         String    @id @default(cuid())
  token      String    @unique  // crypto.randomBytes(32).toString('hex')
  noteId     String    @unique
  note       Note      @relation(fields: [noteId], references: [id])
  shareType  ShareType // ONE_TIME | TIME_BASED
  accessType AccessType // PUBLIC | PASSWORD
  keyHash    String?   // bcrypt hash of access key; null if PUBLIC
  expiresAt  DateTime
  usedAt     DateTime? // set on first successful one-time access
  revokedAt  DateTime? // set when owner force-revokes
  viewCount  Int       @default(0)
  createdAt  DateTime  @default(now())
}

enum ShareType  { ONE_TIME TIME_BASED }
enum AccessType { PUBLIC   PASSWORD   }
```
