import "server-only";
import { cache } from "react";
import { rentersDB } from "@/lib/renters-db";
import type { Property } from "@/lib/types";

export const isFreshId = (id: string) => /^rc-[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id);

export const getFreshListing = cache(async (id: string): Promise<Property | null> => {
  const db = rentersDB();
  if (!db || !isFreshId(id)) return null;
  try {
    const entry = await db.prepare("SELECT payload FROM listings WHERE id = ?").bind(id).first<{payload:string}>();
    return entry ? JSON.parse(entry.payload) as Property : null;
  } catch {
    return null;
  }
});

export const listFreshListings = cache(async (): Promise<Property[]> => {
  const db = rentersDB();
  if (!db) return [];
  try {
    const batch = await db.prepare("SELECT payload FROM listings ORDER BY published_at DESC LIMIT 240").all<{payload:string}>();
    return batch.results.map(r => JSON.parse(r.payload) as Property);
  } catch {
    return [];
  }
});
