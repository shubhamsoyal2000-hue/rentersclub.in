import type { Property } from "./types";

export const channels = ["facebook", "whatsapp", "instagram", "referral"] as const;
type Channel = typeof channels[number];

export function campaignTag(source: unknown) {
  return channels.some(channel => channel === source) ? " [Via " + String(source) + "]" : "";
}

export function campaignPost(p: Property, source: Channel) {
  if (p.is_rented || p.availability !== "Available") return "";
  const money = (n: number) => "₹" + n.toLocaleString("en-IN");
  const url = "https://rentersclub.in/properties/" + encodeURIComponent(p.id) + "?utm_source=" + source;
  const headline = p.property_type + " · " + p.approximate_location + " · " + money(p.rent) + "/month";
  const intro = source === "referral" ? "Know someone moving to Gurgaon? Please share this with them.\n" : "";
  const action = source === "instagram" ? "Tap the link sticker for photos and visit slots." :
    "See photos and request a visit. Please include your move-in date.";
  return intro + headline + "\n" + p.furnishing_status + " · Brokerage " + money(p.rent / 2) +
    " on closure. Visits are free.\n" + action + "\n" + url;
}

export function searchEnquiry(filters: Record<string, unknown>) {
  const clean = (v: unknown) => typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, 80) : "";
  const amount = (v: unknown) => typeof v === "string" && /^[1-9]\d{0,7}$/.test(v)
    ? "₹" + Number(v).toLocaleString("en-IN") : "";
  const min = amount(filters.min_rent);
  const max = amount(filters.max_rent);
  const details = [clean(filters.q), clean(filters.type), clean(filters.furnishing),
    min && "from " + min, max && "up to " + max].filter(Boolean);
  return "Hi Renters Club! Can you help me find a rental in Gurgaon?" +
    (details.length ? " My search: " + details.join(", ") + "." : "") + campaignTag(filters.utm_source);
}
