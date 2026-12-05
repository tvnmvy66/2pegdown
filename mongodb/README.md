# MongoDB Atlas storage

The signup API stores leads in the `signups` collection inside the database selected by `MONGODB_DB` (defaults to `2pegdown`). The API creates the required indexes on its first database connection:

- Unique compound index on `eventId` + `phone` (one signup per WhatsApp number per event)
- Unique index on `referralCode`
- Supporting index on `eventId` + `status`

No public database credentials are used by the browser. All MongoDB access runs inside the Next.js server route.
