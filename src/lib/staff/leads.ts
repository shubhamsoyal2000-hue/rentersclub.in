import "server-only";

export const leadAreas = ["Sushant Lok Phase 1", "Sector 43", "Sector 52"] as const;
export const leadTypes = ["1RK", "1BHK", "2BHK", "3BHK", "4BHK+"] as const;
export const leadChannels = ["Facebook", "Reddit", "Marketplace", "Referral", "Direct owner", "Other"] as const;
export const leadStatuses = ["new", "contacted", "confirmed", "on hold", "rented"] as const;
export type LeadStatus = (typeof leadStatuses)[number];
export type Lead = {
  id: string;
  area: (typeof leadAreas)[number];
  property_type: (typeof leadTypes)[number];
  rent: number;
  source_channel: (typeof leadChannels)[number];
  source_url: string;
  source_reference: string;
  source_posted_at: string;
  available_from: string;
  owner_contact: string;
  status: LeadStatus;
  owner_confirmed_at: string;
};

const hour = 3_600_000;
export function freshness(lead: Pick<Lead, "status" | "owner_confirmed_at">, now = Date.now()) {
  if (lead.status === "rented" || lead.status === "on hold") return "paused";
  if (lead.status !== "confirmed" || !lead.owner_confirmed_at) return "unverified";
  const age = now - Date.parse(lead.owner_confirmed_at);
  return age >= 72 * hour ? "overdue" : age >= 48 * hour ? "due" : "fresh";
}
export function istDateTime(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) || !validDate(value.slice(0, 10))) throw Error("Enter a valid post date and time in IST.");
  const time = Date.parse(value + ":00+05:30");
  if (!Number.isFinite(time) || time > Date.now()) throw Error("The post date cannot be in the future.");
  return new Date(time).toISOString();
}
export function validDate(s: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const time = Date.parse(s + "T00:00:00Z");
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === s;
}
export function canonicalLeadUrl(raw: string) {
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || url.username || url.password || url.port) throw Error();
    url.hash = "";
    url.hostname = url.hostname.replace(/^(www\.|m\.(?=facebook\.com$))/, "");
    url.pathname = url.pathname.replace(/\/+$/, "") || "/";
    for (const k of [...url.searchParams.keys()]) {
      if (/^utm_/i.test(k) || /^(fbclid|gclid|igshid|ref|ref_src|rdt)$/i.test(k)) url.searchParams.delete(k);
    }
    url.searchParams.sort();
    return url.toString();
  } catch {
    throw Error("Use a valid HTTPS link to the source post.");
  }
}
