# Renters Club staff on Cloudflare Free

**No paid services are required for this design.** Keep the account on Workers
Free. The site, photos, rental records and optional cover-test counts use Workers
and a single D1 database. No Vercel Blob, R2, Redis, or paid image optimizer.
Do not add billing or start a paid trial for the preview.

## First test deployment (owner's existing or new Free Cloudflare account)

1. Create an empty Free D1 database, give it the Renters Club name, and replace the
   placeholder database ID in wrangler.jsonc with the new database ID.
2. Apply migrations through Wrangler to that new database only. No seed data, no
   legacy import. Set the secret RC_STAFF_ACCESS_KEY in Cloudflare (a fresh
   password-manager generated 43+ character base64url key), never in Git or chat.
3. Set RC_STAFF_ORIGIN to the exact encrypted workers.dev preview origin.
   Set RC_COVER_EXPERIMENTS=true only when ready to collect anonymous cover counts.
   Build with NEXT_PUBLIC_RENTAL_LISTINGS_ENABLED=false and the confirmed business
   WhatsApp number. Deploy to the temporary workers.dev address first.
4. Check mobile upload, sign-in after refresh, 12-photo uploads, gallery, list/detail
   links and cover events. Check actual CPU and free quota use on the dashboard.
   Unpublish test data before a production switch. No custom DNS change until the
   preview passes and the owner approves the exact switch; preserve mail/DNS records.

Free D1 limits include 500 MB per database, 5 GB per account, and daily query quotas.
If free usage is exhausted, service may pause or reject requests until reset. This is
safer than enabling overage billing. This is low-volume launch storage, not a bulk
photo archive. When larger scale is necessary, review storage alternatives with the
owner; never create a paid resource without approval.

## Local proof

Node 22+ recommended. Use npm ci, then run:
```sh
NEXT_PUBLIC_RENTAL_LISTINGS_ENABLED=false npx opennextjs-cloudflare build
npx wrangler deploy --dry-run --outdir /tmp/rentersclub-cf-dry-run
cp /tmp/rentersclub-cf-dry-run/worker.js .open-next/test-bundle.js
node tests/cloudflare-free.mjs
node tests/cover-metrics.mjs
```
The test uses only synthetic pictures and an in-memory test database. It checks a
30-day signed-in cookie, rejecting unauthenticated publishing, publishing 12 WebP
photos atomically with a listing, exact saved image bytes, filters, and deduplicated
A/B counts. It does not log secrets or touch the live site. A deployed preview is
needed to measure actual production Worker CPU limits.

The uploader proposes a cover based on exposure, clarity and framing, with a manual
override. Optional A/B tests use two pictures, 28 days and at least 250 views per
version. The winner changes only with sufficient data. A browser tab's random
property-specific assignment is the only visitor identifier stored. Availability
and lease details are independent of cover choice.

## Private sourcing inbox

After applying `migrations/0002_private_leads.sql`, sign in at `/staff/leads`
using the same staff session as the uploader. The inbox only accepts whole
rental units in Sushant Lok Phase 1, Sector 43 and Sector 52 (expansion). Save
links manually or enter a unique source reference if there is no link. Add
private contact details only when the owner volunteered them. The inbox
doesn't gather leads from other sites, contact owners, or publish listings.

Source-posted time is IST, available-from is a separate calendar date, and
"Owner confirmed now" records the actual availability check. Confirmed leads
are due at 48 hours and overdue at 72 hours; on-hold and rented leads aren't
active. The updated-time queue shows up to 200 records. The source link and
contact fields are not part of the public inventory. Use Remove to delete a
lead and its private details from the live table; database backups are subject
to the hosting service's retention policy.

For an isolated Cloudflare emulator privacy/workflow test, build the Worker
using the local proof steps above, then run `node tests/private-leads.mjs`.
