# Production releases

RentersClub.in uses the `cloudflare-production` branch for production builds. Test changes on a separate branch first; only advance the release branch when ready to publish. `main` is not the Cloudflare release branch.

The Cloudflare build uses `npm run build:cloudflare` and then `npm run deploy:cloudflare` for the existing Worker. Set `RC_PRODUCTION_D1_ID` and `NEXT_PUBLIC_WHATSAPP_NUMBER` in Cloudflare's production build environment. Keep runtime secrets in Cloudflare, not in Git. Preview branch builds are disabled. After deployment, check the homepage, public listings, photo gallery, WhatsApp link, and staff sign-in gate.
