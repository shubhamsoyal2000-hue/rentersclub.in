import "server-only";
import { cache } from "react";
import { coverExperimentLength, winningCover } from "@/lib/cover-metrics";
import { rentersDB } from "@/lib/renters-db";
import type { Property } from "@/lib/types";

function enabled() {
  return process.env.RC_COVER_EXPERIMENTS === "true" ? rentersDB() : null;
}

export function experimentOpen(p: Property) {
  const now = Date.now();
  const start = Date.parse(p.created_at);
  return Boolean(enabled() && !p.cover_test_paused && p.photos.length >= 2 && now >= start && now < start + coverExperimentLength && !p.is_rented);
}

export const coverForProperty = cache(async (p: Property): Promise<{testing:boolean;winner:0|1}> => {
  const db = enabled();
  if (!db || p.cover_test_paused || p.photos.length < 2 || !p.id.startsWith("rc-") || p.is_rented) return {testing:false,winner:0};
  if (experimentOpen(p)) return {testing:true,winner:0};
  try {
    const raw = await db.prepare("SELECT arm, COUNT(*) AS views, SUM(clicked) AS clicks FROM cover_activity WHERE listing_id = ? GROUP BY arm")
      .bind(p.id).all<{arm:0|1;views:number;clicks:number}>();
    const [a,b] = [0,1].map(arm => raw.results.find(r=>r.arm===arm) ?? {views:0,clicks:0});
    return {testing:false,winner:winningCover(a,b)};
  } catch {
    return {testing:false,winner:0};
  }
});

export async function recordCoverEvent(id:string, browserTab:string, arm:0|1, event:"view"|"click") {
  const db = enabled();
  if (!db) return;
  // Only the opaque property-specific assignment is stored, never an IP address or contact.
  // The cutoff keeps individual test data bounded on the launch database.
  await db.prepare(`INSERT INTO cover_activity(listing_id, visitor, arm, clicked)
    SELECT ?, ?, ?, ? WHERE
    (SELECT COUNT(*) FROM (SELECT 1 FROM cover_activity WHERE listing_id = ? LIMIT 2000)) < 2000 OR
    EXISTS(SELECT 1 FROM cover_activity WHERE listing_id = ? AND visitor = ?)
    ON CONFLICT(listing_id, visitor) DO UPDATE SET clicked = MAX(cover_activity.clicked, excluded.clicked)`)
    .bind(id,browserTab,arm,event==="click"?1:0,id,id,browserTab).run();
}
