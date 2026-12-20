# Renters Club — ChatGPT sourcing workflow (pilot)

No AI API keys or automated WhatsApp sends. ChatGPT Plus is the interactive
reasoning and image-reading layer. The staff portal is the source of truth.

## Daily workflow
1. Upload one or more To-Let board photos to ChatGPT. Ask it to transcribe
   only visible mobile numbers, label uncertain characters and preserve the
   photo filename and any visible area. Never invent a phone digit, area,
   rent, or property type. The owner reviews uncertain numbers before saving.
2. Sign into the existing staff portal; open /staff/leads, then Contact intake.
   Paste up to 25 verified numbers per batch (group by source/area when known).
   Numbers normalize to Indian country code 91 and duplicates are skipped.
   The record has no messaging permission until permission is explicitly
   obtained; a number on a board does not itself establish WhatsApp opt-in.
3. Once a contact has opted in, record status and consent context. Ask ChatGPT
   to draft a single message; the operator approves the exact recipient and
   text before ChatGPT sends via the linked WhatsApp Web cloud browser. Do not
   bulk-send, send unsolicited automated messages, or read unrelated chats.
4. After a reply, update the contact classification, consent and notes.
   If the owner gives the location, unit type and monthly rent, save the
   property separately in /staff/leads. Record availability only when the
   owner confirms it. Public listing stays behind its existing approval flow.
5. Treat opt-outs and unavailable properties as no outreach. Review
   the private queue during each work session. Browser authentication and
   ChatGPT usage limits may require the operator to intervene.

## Technical review
- Additive migration: 0003_sourcing_contacts.sql; do not apply to production
  until separately approved. No changes to public listings or the existing
  private lead table.
- Uses the same staff session and same-origin check as existing lead inbox;
  no external API or new service. Responses are private and not indexed.
- Validate locally: Node 24+ `node tests/sourcing-intake.mjs` and
  `node tests/sourcing-route.mjs` (route with mocked Next/Cloudflare plumbing).
- Before releasing, build the full Cloudflare worker and run the existing
  private-leads test, then verify /staff/sourcing rejects anonymous access,
  batch creation and duplicate skips, consent updates, and privacy on an
  isolated D1 database. Release only after approval.
