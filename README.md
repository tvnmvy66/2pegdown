# 2pegdown — Next.js landing page starter

A mobile-first, punk-zine-inspired landing page based on the supplied 2pegdown PRD and DesignThinkers reference. The artwork and layout are original; the reference is used for visual direction only.

## Included

- App Router + TypeScript + Tailwind CSS (with custom CSS for the collage treatment)
- Responsive announcement ticker, navigation, lilac hero and cyan event sticker
- Mystery-location messaging: the venue is disclosed to confirmed guests 5 nights before the party
- No DJ, music-genre, house or villa claims are published until the event details are confirmed
- Event details, vibe, how-it-works, sign-up, FAQ and footer sections
- Sticky mobile CTA
- Sign-up form with client-side checks and server-side Zod validation
- MongoDB Atlas persistence with an atomic upsert keyed by `(eventId, phone)` so repeat submissions update the existing event entry
- Automatic unique indexes for event + WhatsApp number and referral code
- Optional Upstash rate limit: 5 submissions per IP per 10 minutes
- Referral code generation and WhatsApp share action
- Dynamic `.ics` calendar download
- Event details kept in `lib/event.ts`

## 1. Start the app

Use a current Node.js LTS release, then run:

```bash
npm install
cp .env.example .env.local
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env.local` instead of `cp` if needed.

Open `http://localhost:3000`.

## 2. Connect MongoDB Atlas

1. Create a MongoDB Atlas project and a database deployment/cluster.
2. In **Database Access**, create a database user with a strong password. Use a database-specific role with read/write access to the `2pegdown` database rather than an Atlas account/API key.
3. In **Network Access**, allow connections from your development machine's IP address. For production, configure network access appropriate to your hosting provider. Avoid leaving broad network access enabled unless your deployment setup requires it and you understand the exposure.
4. In the cluster's **Connect → Drivers** flow, select Node.js and copy the connection string.
5. Put the URI in `.env.local` as `MONGODB_URI`. Replace the username, password and cluster host. URL-encode special characters in the password (for example `@`, `#`, `/` or `:`).
6. Set `MONGODB_DB=2pegdown` (or another database name you prefer).
7. Restart the Next.js development server after changing environment variables.

Example:

```env
MONGODB_URI=mongodb+srv://db_user:URL_ENCODED_PASSWORD@cluster0.example.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB=2pegdown
```

The `signups` collection and its indexes are created automatically when the first valid signup reaches the API. The unique `(eventId, phone)` index prevents duplicate entries for the same WhatsApp number and event. Re-submitting updates the existing entry while preserving its original referral code, status and creation date.

**Security:** `MONGODB_URI` must remain server-only. Do not rename it to `NEXT_PUBLIC_MONGODB_URI`, commit `.env.local`, or put it in client-side code. The `.gitignore` already excludes local environment files.

## 3. Optional rate limiting

Create an Upstash Redis database and add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. When both are present, the API applies a sliding-window limit of five requests per IP per ten minutes. Without them, this optional layer is disabled.

## 4. Add real contact links

Set these only after the official details are confirmed:

```env
NEXT_PUBLIC_INSTAGRAM_URL=https://instagram.com/your-confirmed-handle
NEXT_PUBLIC_WHATSAPP_URL=https://wa.me/91XXXXXXXXXX
```

Also update the privacy notice/contact route before collecting real personal data. The exact venue, official social handle and WhatsApp number were not supplied, so they are intentionally not fabricated. The venue stays secret until 5 nights before the party and is disclosed to confirmed guests in the 2pegdown hood. No DJ, music-genre, house or villa claims are made.

## 5. Event changes

Edit `lib/event.ts` for the event ID, date, time, area, price and age limit. Update the `.ics` route if the date or timing changes, and update the database event ID strategy before creating another event.

## Before production

- Add the approved privacy notice and a real deletion-request contact.
- Confirm the licensed venue and the 2 AM finish time.
- Add a real Open Graph image at `public/og-image.png` and configure it in `app/layout.tsx`.
- Choose the final domain extension for `2pegdown.[TLD TBD]`, then set `NEXT_PUBLIC_SITE_URL` in the production environment. `metadataBase` is intentionally unset until then.
- Configure team alerts (WhatsApp/Telegram) after choosing an approved provider; this starter does not send alerts yet.
- Verify the 2pegdown hood is an announcement-only WhatsApp Community setup that protects member phone numbers.
- Test the flow in Instagram and WhatsApp in-app browsers, plus Safari iOS and Chrome Android.
