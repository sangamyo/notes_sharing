# Note-Sharing App — POC

## Overview

A secure note-sharing application where authenticated users can
create notes with titles and content, then generate expiring share
links with fine-grained access control. Each link supports one-time
or time-based expiry, public or password-protected access, and view
count tracking — all with race-condition safety on concurrent
requests.

## Goals

1. A signed-in user can create a note and immediately receive a
   secure, shareable link.
2. Any recipient can open a share link and either view it directly
   (public) or unlock it with the correct password.
3. Every share link respects its expiry and access rules —
   expired, revoked, or already-used links are always rejected.
4. View count is accurate even when multiple users open the same
   link simultaneously.
5. One-time links cannot be used more than once, even under
   concurrent load.

## Core User Flow

1. User visits `/register` and creates an account.
2. User signs in at `/login`.
3. User navigates to `/notes/new`, fills in title, content,
   expiry date/time, share type (one-time or time-based), and
   access type (public or password-protected), then submits.
4. Server creates the note, generates a secure token and — if
   password-protected — a dynamic access key, then returns the
   share link and (if applicable) the access key to the user.
5. User copies the share link (and access key if applicable) and
   shares it.
6. Recipient opens `/share/[token]`.
   - Public link → note content displayed immediately; view
     count incremented.
   - Password-protected link → password prompt shown; correct
     key unlocks and increments view count; wrong key returns an
     error with no count change.
7. If the link is expired, revoked, or one-time-already-used,
   the recipient sees an appropriate error — no content, no
   count change.
8. Note owner can view their note at `/notes/[id]` and force-
   revoke the share link from that page.

## Features

### Note Creation
- Title, content (freeform text), expiry date/time picker
- Share type: one-time access OR time-based access
- Access type: public OR password-protected

### Share Link Generation
- Cryptographically secure random token (not guessable)
- For password-protected links: separate dynamic access key
  generated server-side and shown once to the owner
- Link format: `/share/[token]`

### Share Link Access
- Public links: open directly, increment view count
- Password-protected links: password gate, unlock on correct key
- Wrong password: 401 response, no view count change
- Expired (time-based): 410 response, no content
- One-time already used: 410 response, no content
- Revoked: 410 response, no content
- Invalid token: 404 response

### View Count Tracking
- Incremented atomically only on successful access
- Public view = +1; correct password unlock = +1
- Wrong password, expired, revoked, invalid = no change

### Race-Condition Safety
- One-time links use a database-level atomic
  compare-and-swap (UPDATE … WHERE used = false RETURNING)
  so concurrent requests cannot both succeed
- View count uses atomic increment (UPDATE … SET views = views + 1)
  not read-then-write

### Note Owner Controls
- Owner can view full note detail including current view count
  at `/notes/[id]`
- Owner can force-revoke the share link; subsequent access
  returns 410

### Auth
- Register with email + password
- Login session persisted via JWT or session cookie
- All note mutation routes require authenticated user

## Scope

### In Scope
- `/login`, `/register`, `/notes/new`, `/notes/[id]`,
  `/share/[token]` pages
- PostgreSQL database via Prisma or Drizzle
- Next.js API route handlers (or Hono.js) for all backend logic
- shadcn/ui components with Tailwind CSS
- Race-condition-safe one-time link consumption
- Atomic view count increments
- Password hashing for access keys
- Rate limiting on password-attempt endpoint

### Out of Scope
- Note editing or deletion after creation
- Multiple share links per note
- Note listing / dashboard page
- Rich text / markdown rendering in notes
- Email delivery of share links
- OAuth / social login
- Mobile-native app
- Admin panel

## Success Criteria

1. A signed-in user can create a note and receive a valid
   share link within 2 seconds.
2. A public share link opens the note content without any
   additional input.
3. A password-protected share link rejects wrong keys and
   accepts the correct key.
4. A one-time link becomes inaccessible after the first
   successful view — even if two requests arrive simultaneously.
5. A time-based link becomes inaccessible after its expiry
   date/time.
6. A revoked link returns a 410 immediately after revocation.
7. View count reflects only successful accesses and never
   double-counts on concurrent requests.
8. `npm run build` passes with zero TypeScript errors.
