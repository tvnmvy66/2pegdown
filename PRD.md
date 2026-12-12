# 2pegdown — Product Requirements Document (PRD)
**Event:** 2pegdown · Sat 19 Dec 2026 · 8 PM – 2 AM · Malad, Mumbai · ₹999 Entry · 18+  
**Scope:** Website House Guidelines & Policy Integration + Database-Backed Real-Time Multi-Poll System

---

## 1. Objectives
1. **Clear Guest Accountability Before RSVP:** Present both the **Website House Guidelines** and **House Rules (After Location Reveal)** directly below the FAQ section and on the dedicated policy page (`/privacy` and `/policy`), requiring explicit agreement in the RSVP consent checkbox before form submission.
2. **Database-Backed Live Polls:** Persist all polls and votes in MongoDB (`polls` and `poll_votes` collections), prevent duplicate ballot stuffing per browser/device while allowing vote switching, and stream live vote tallies across active viewers in real time.
3. **Multi-Poll Extensibility:** Structure data models, API routes, and UI components around `pollId` so additional live polls (e.g., music vibe, arrival slot, drink preferences) can be launched without schema changes or front-end rewrites.

---

## 2. House Guidelines, House Rules & Consent Flow

### 2.1 Placement & Navigation
- **Landing Page (`#guidelines`):** Placed directly beneath the `#faq` section inside the Lilac/Paper punk-zine rhythm (or crisp high-contrast zine cards right below the FAQ panel) so visitors read them naturally before/while checking out, with an anchor link `#guidelines` accessible from the signup consent checkbox and navigation/footer.
- **Policy Page (`/privacy` & `/policy`):** Update `/privacy` into a unified **Privacy & House Guidelines** policy page containing the full privacy notice, Website House Guidelines, and House Rules (After Location Reveal). Add `/policy` route rendering the same page (or redirecting cleanly) so either URL works.

### 2.2 Content Structure
- **Website House Guidelines:**
  1. **Lost & Found:** Because we rent private venues exclusively for the night, 2pegdown and the property host are not liable for lost, stolen, or damaged personal items. We do a basic sweep at 2:00 AM wrap-up, but we cannot ensure or guarantee the recovery or return of anything left behind.
  2. **Property Damage:** Respect the space. Any deliberate or reckless damage to the rented venue, furniture, or sound equipment will be charged directly to the responsible guest.
- **House Rules (After Location Reveal):**
  1. **Zero-Tolerance Policy:** Strict zero tolerance for illegal substances, harassment, aggressive intoxication, or non-consensual filming/photography. Violators will be escorted out immediately without a refund.
  2. **Guestlist & Pin Privacy:** Forwarding the secret venue pin to unconfirmed guests is strictly prohibited. Unregistered walk-ins and plus-ones will be turned away at the gate.
  3. **Alcohol & Glassware:** Outside alcohol is strictly prohibited unless explicitly confirmed by the team. No glass bottles are allowed on the dance floor.
  4. **Gate Cutoff & Re-Entry:** Gates close at 11:30 PM sharp, with no re-entry after 12:00 AM.
  5. **Right of Admission Reserved (ROAR):** The organizers reserve the right to deny entry or remove anyone disrupting the vibe or safety of the room.
  6. **Safe Exit:** 2pegdown is not responsible for incidents once guests exit the venue premises. Please pre-book a cab or assign a designated driver for the 2:00 AM wrap-up.

### 2.3 Signup Consent Requirement
- Update the required consent checkbox in the RSVP form (`#signup`) to require confirmation of:
  - 18+ age and valid photo ID,
  - Agreement to the **House Guidelines** (`#guidelines`) and **Policy** (`/policy`),
  - Consent to WhatsApp coordination.
- Persist `agreedHouseGuidelines: true` alongside `consentContact: true` on `SignupDocument` in MongoDB.

---

## 3. Database-Backed Real-Time Multi-Poll System

### 3.1 MongoDB Collections & Indexes
1. **`polls` collection (`PollDocument`):**
   - `pollId` (string, unique index `unique_poll_id`) — e.g., `"dress-code-2026-12-19"`
   - `eventId` (string, indexed with `status` as `event_poll_status`)
   - `badge` (string) — e.g., `"DRESS CODE POLL · 7 LOOKS"`
   - `title` (string)
   - `description` (string)
   - `status` (`"open" | "closed"`)
   - `allowSwitch` (boolean)
   - `sortOrder` (number)
   - `options` (array of `{ id, number, title, tag, description, fitNote, accent }`)
   - `createdAt`, `updatedAt` (Date)
   - **Auto-Seeding:** `ensurePollsSeeded()` runs idempotently (`$setOnInsert` / `updateOne` upsert by `pollId`) so configured polls in `lib/poll.ts` exist in MongoDB automatically on first request.

2. **`poll_votes` collection (`PollVoteDocument`):**
   - `eventId` (string)
   - `pollId` (string)
   - `voterId` (string — anonymous UUID stored in `localStorage`, validated `^[a-zA-Z0-9_-]{8,80}$`)
   - `optionId` (string)
   - `createdAt`, `updatedAt` (Date)
   - **Indexes:**
     - Unique compound index `{ pollId: 1, voterId: 1 }` (`unique_poll_voter`) guarantees one vote per visitor per poll and atomic vote-switching.
     - Supporting index `{ pollId: 1, optionId: 1 }` (`poll_option_counts`) speeds up `$group` vote tally aggregations.

### 3.2 API Endpoints
- **`GET /api/poll?pollId=<id>&voterId=<id>` (and `&all=1`):**
  - Reads poll metadata from `polls` (seeded from `lib/poll.ts`) and aggregates counts from `poll_votes` (with an in-memory fallback only when `MONGODB_URI` is unset for local offline preview).
  - Returns `{ ok, poll, counts, totalVotes, userVote, storage, updatedAt }` (or `{ ok, polls, storage, updatedAt }` when `all=1`).
- **`POST /api/poll`:**
  - Body: `{ pollId?, optionId, voterId }` validated with Zod.
  - Checks that `poll.status === "open"` and `optionId` exists in that poll's options.
  - Upserts into `poll_votes` (`{ pollId, voterId }`), emits an in-process update event for SSE subscribers, and returns the updated poll state.
  - Optional Upstash sliding-window rate limit (30 requests / 10 minutes per IP).
- **`GET /api/poll/stream?pollId=<id>&voterId=<id>` (Server-Sent Events):**
  - Streams `text/event-stream` `poll-update` events:
    1. Immediately sends current state on connect.
    2. Pushes updates immediately whenever a vote lands on the same server instance.
    3. Re-syncs from MongoDB every 3 seconds while connected so votes from other serverless instances/devices appear live.
    4. Gracefully closes after 50 seconds (client `EventSource` auto-reconnects seamlessly) and cleans up listeners on client disconnect (`request.signal`).

### 3.3 Client Live UX
- Connects to `/api/poll/stream` via `EventSource` for real-time updates, displaying a pulsing `LIVE` badge and storage indicator (`LIVE · DB SYNCED` vs local dev mode).
- Falls back cleanly to visibility-aware 4-second polling if `EventSource` drops or is unavailable.
- Applies optimistic UI state on click and reconciles with server-confirmed tallies.
- Preserves WhatsApp integration (`COPY WHATSAPP POLL` and `SHARE YOUR PICK ↗`).

---

## 4. Non-Functional & Verification Requirements
- **Zero fake data:** Poll counts start at `0` until real votes are cast.
- **Accessibility & Responsiveness:** Keyboard-navigable buttons with `aria-pressed`, `aria-live="polite"` vote announcements, and mobile-first grids down to `360px`.
- **Verification:** `tsc --noEmit`, `next build`, API round-trip tests (`GET`/`POST`/`SSE`), and live browser verification across desktop and mobile viewports.
