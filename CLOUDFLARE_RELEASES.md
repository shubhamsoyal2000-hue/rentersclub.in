# Production releases

RentersClub.in uses the `cloudflare-production` branch for production builds. Test changes on a separate branch first; only advance the release branch when ready to publish. `main` is not the Cloudflare release branch.

The Cloudflare build uses `npm run build:cloudflare` and then `npm run deploy:cloudflare` for the existing Worker. Set `RC_PRODUCTION_D1_ID` and `NEXT_PUBLIC_WHATSAPP_NUMBER` in Cloudflare's production build environment. Keep runtime secrets in Cloudflare, not in Git. Preview branch builds are disabled. After deployment, check the homepage, public listings, photo gallery, WhatsApp link, and staff sign-in gate.

## P0 sourcing intake — 2026-12-20

The production D1 binding was verified against the existing Worker and custom domain. Migration `0003_sourcing_contacts.sql` was applied via the D1 console, including the queue index and migration ledger entry. Read-only verification showed two existing listings, zero new contacts, and the new index and migration record present. No public listing records were modified. The release includes contact intake, normalized phone deduplication, classification and consent tracking. Photo transcription remains operator-assisted through ChatGPT, with human review before intake.
