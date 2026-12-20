import "server-only";
import { cache } from "react";
import { coverExperimentLength, winningCover } from "@/lib/cover-metrics";
import type { Property } from "@/lib/types";

function config() {
  if (process.env.RC_COVER_EXPERIMENTS !== "true") return null;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && /^https:\/\/[a-z0-9-]+\.upstash\.io\/?$/.test(url) && token ? {url,token} : null;
}

async function command(args: Array<string | number>) {
  const redis = config();
  if (!redis) return null;
  const response = await fetch(redis.url, {method:"POST", headers:{Authorization:`Bearer ${redis.token}`,"Content-Type":"application/json"}, body:JSON.stringify(args), cache:"no-store", signal:AbortSignal.timeout(2500)});
  if (!response.ok) throw new Error("Cover counts unavailable");
  const data = await response.json();
  if (data.error) throw new Error("Cover counts unavailable");
  return data.result;
}

const testStart = (p: Property) => Date.parse(p.created_at);
const key = (id: string) => `rc:cover:v1:${id}`;
export function experimentOpen(p: Property) {
  const current = Date.now(), start = testStart(p);
  return Boolean(config() && p.photos.length >= 2 && current >= start && current < start + coverExperimentLength && !p.is_rented);
}

export const coverForProperty = cache(async (p: Property): Promise<{testing:boolean;winner:0|1}> => {
  if (!config() || p.photos.length < 2 || !p.id.startsWith("rc-") || p.is_rented) return {testing:false,winner:0};
  if (experimentOpen(p)) return {testing:true,winner:0};
  try {
    const counts = await command(["HMGET",key(p.id),"0v","0c","1v","1c"]) as Array<string | null> | null;
    if (!Array.isArray(counts)) return {testing:false,winner:0};
    const [av,ac,bv,bc] = counts.map(n => Number(n || 0));
    return {testing:false,winner:winningCover({views:av,clicks:ac},{views:bv,clicks:bc})};
  } catch {
    return {testing:false,winner:0};
  }
});

const recordScript = `
local cap = tonumber(redis.call('HGET', KEYS[1], '0v') or '0') + tonumber(redis.call('HGET', KEYS[1], '1v') or '0')
if redis.call('EXISTS', KEYS[2]) == 0 then
  if cap >= 5000 then return 0 end
  redis.call('SET', KEYS[2], '1', 'EX', 86400)
  redis.call('HINCRBY', KEYS[1], ARGV[1] .. 'v', 1)
end
if ARGV[2] == 'click' and redis.call('GET', KEYS[2]) == '1' then
  redis.call('SET', KEYS[2], '2', 'EX', 86400)
  redis.call('HINCRBY', KEYS[1], ARGV[1] .. 'c', 1)
end
return 1
`;

export async function recordCoverEvent(id: string, session: string, arm: 0|1, event: "view"|"click") {
  // Session keys are random, property-scoped and expire within a day. Aggregate
  // totals are retained to keep the selected winner after the experiment.
  await command(["EVAL",recordScript,2,key(id),`${key(id)}:${session}`,arm,event]);
}
