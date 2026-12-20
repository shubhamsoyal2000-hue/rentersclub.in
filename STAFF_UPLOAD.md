# Renters Club staff uploads

Open `/staff/upload` on the existing Renters Club site. On a phone, staff can select
up to 12 photos in one pass, change the suggested cover, fill public listing details,
and publish explicitly. The browser prepares files locally; the server checks and
re-encodes them. The secret key never goes into client code. The secure same-site
cookie remembers an ordinary browser for 30 days and Sign out clears that browser.
Rotating the staff key revokes all sessions. Don't reuse any account password.

## Production setup

- Connect the existing Renters Club **public** Blob store and enable its
  `BLOB_READ_WRITE_TOKEN` on the Renters Club Vercel project. Keep it server-only.
  Avoid using a production storage token on arbitrary preview deployments. For
  integration tests use a separate empty test store rather than publish demo stock.
- Set `RC_STAFF_ORIGIN=https://rentersclub.in` in production to match the canonical site.
- Set a private, high-entropy `RC_STAFF_ACCESS_KEY` (43–86 characters using only
  letters, digits, hyphen and underscore) in Vercel production settings. Use a password
  manager or a secure setup process; never commit it or send it in chat. Share access
  only with staff who may publish public listings.
- Leave `NEXT_PUBLIC_RENTAL_LISTINGS_ENABLED` false. Fresh publications are
  discovered under `fresh-v1/records/`, not through the disabled legacy feed.
- Redeploy. Open `/staff/upload` and verify signed-out clients cannot publish.
  Select actual, cleared photos, check the suggested cover and publish only approved
  fresh inventory. Use a neighborhood/block, not the exact address or pin.

## Optional cover-photo experiments

The automatic suggestion prioritizes a clear, well-exposed, landscape composition;
it's not an AI judgment of the room. The uploader can choose a different cover.
Once staff confirms a shortlist, the first two photos are A and B. Set
`RC_COVER_EXPERIMENTS=true`, `UPSTASH_REDIS_REST_URL` and
`UPSTASH_REDIS_REST_TOKEN` (server-only) before publishing new records to start
tracking from their first day. With analytics off, everyone sees the default cover.

A browser tab gets a random 50/50 version per property, retained in session storage.
A view counts when 50% of the card is visible for 500 ms, or when the viewer clicks.
A click means opening the listing from that card. Deduplication uses a random
per-property tab key that expires within a day; no contact or address details are
sent to the analytics store. Counts expire from individual keys, not totals.
The test stops after 28 days. Require 250 qualifying views in each group and at least
20 clicks overall, and only switch on a two-proportion z statistic above 1.96.
Otherwise retain the original without calling a winner. These are directional site
metrics, not a measure of views or enquiries outside Renters Club. Browse data is
not used to alter rent, availability, or ordering.

Staff uploads do not transfer photos from ChatGPT. If you previously sent photos
to the Dot, select the actual images on-device rather than reusing a browser action
that is still waiting for permission.
