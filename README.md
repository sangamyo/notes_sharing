# Secure Notes

A Next.js POC for creating and sharing plaintext notes through secure, expiring links. Links can be public or access-key protected, and can be time-based or consumable exactly once.

## Setup

1. Install Node.js 18.17 or newer and PostgreSQL.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create local environment settings:

   ```bash
   cp .env.example .env
   ```

4. Set `DATABASE_URL` to a PostgreSQL connection string and set `JWT_SECRET` to a long, random secret.
5. Create the database tables and Prisma client:

   ```bash
   npx prisma migrate dev --name init
   npx prisma generate
   ```

6. Start the app:

   ```bash
   npm run dev
   ```

7. Open `http://localhost:3000/register`, create an account, then create a note at `/notes/new`.

To validate the project:

```bash
npx tsc --noEmit
npm run build
```

## Tech Stack

- Next.js 14 App Router and TypeScript
- Tailwind CSS and shadcn/ui primitives
- PostgreSQL and Prisma
- `jose` JWT sessions in HttpOnly cookies
- `bcryptjs` for password and access-key hashes
- Node.js `crypto` for secure tokens and access keys
- Zod request validation

## Database Schema

`User` owns many `Note` rows. Each note has exactly one optional `ShareLink`.

```text
User 1 ── * Note 1 ── 1 ShareLink
```

`ShareLink` stores a unique 64-character random token, expiry, access and share type, optional bcrypt access-key hash, revoked/used timestamps, and an integer view count. The complete source of truth is [prisma/schema.prisma](/Users/hariomkasaundhan/Documents/note_sharing/prisma/schema.prisma).

## Share Link Flow

1. An authenticated owner creates a note and selects its expiry, share type, and access type.
2. The server creates the note and link together, generating a cryptographically random token.
3. A public link returns content immediately if valid. A password link returns only its access type until unlocked.
4. The owner can inspect the note and revoke its link. A revoked link always returns `410 Gone`.

## Password and Key Generation

For password-protected links, the server generates a 32-character hex access key from `crypto.randomBytes(16)`. It is bcrypt-hashed with 12 rounds before persistence. Plaintext is returned only from the successful creation response and is never logged, stored, or returned again.

User passwords are also bcrypt-hashed with 12 rounds. Sessions are signed JWTs using `JWT_SECRET`, stored in a seven-day HttpOnly, SameSite=Lax cookie.

## Expiry and Revocation

Every access checks `expiresAt`, `revokedAt`, and, for one-time links, `usedAt`. Invalid tokens return `404`; expired, revoked, and already-consumed links return `410`, with no note content.

Revocation requires a valid session and ownership check before updating `revokedAt`.

## View Counts and Race Conditions

Successful public views and successful password unlocks increment `viewCount` through Prisma's atomic `{ increment: 1 }` update. Failed password attempts and unavailable links never affect the count.

One-time consumption uses one guarded database update:

```text
WHERE token = ?
  AND usedAt IS NULL
  AND revokedAt IS NULL
  AND expiresAt > NOW()
```

The same update sets `usedAt` and atomically increments the view count. The request succeeds only when exactly one row is updated, preventing two concurrent users from consuming the same link.

## Scale and Brute-force Protection

- **One million opens:** PostgreSQL conditional updates keep the correctness boundary in the database. For production scale, use connection pooling, horizontal app replicas, monitoring, and a CDN only for static assets; share resolution remains dynamic.
- **Brute-force protection:** This POC limits password attempts to five per token/IP over 15 minutes and sends `Retry-After` with `429`. In a multi-instance deployment, replace the in-memory store with a shared solution such as Upstash Redis.

## API Status Codes

The API consistently returns `200`, `201`, `400`, `401`, `403`, `404`, `410`, `422`, or `429` as appropriate. Error responses follow this shape:

```json
{ "error": "Human readable message", "code": "MACHINE_CODE" }
```
