import { readFileSync, writeFileSync } from "node:fs";
const databaseId = process.env.RC_PRODUCTION_D1_ID;
if (!databaseId || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(databaseId)) {
  throw new Error("Set RC_PRODUCTION_D1_ID in the Cloudflare build environment.");
}
const config = JSON.parse(readFileSync("wrangler.jsonc", "utf8"));
if (config.name !== "renters-club-preview" || !config.keep_vars)
  throw new Error("The build must target the existing Renters Club Worker and preserve runtime variables.");
config.d1_databases = [{
  binding: "RENTALS_DB", database_name: "renters-club-preview-only",
  database_id: databaseId, migrations_dir: "migrations",
}];
writeFileSync("wrangler.production.local.json", JSON.stringify(config, null, 2) + "\n");
