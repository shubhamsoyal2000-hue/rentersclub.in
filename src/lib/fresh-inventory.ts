import "server-only";
import { get, list } from "@vercel/blob";
import { cache } from "react";
import type { Property } from "@/lib/types";

export const recordPrefix = "fresh-v1/records/";
export const photoPrefix = "fresh-v1/photos/";
export const isFreshId = (id: string) => /^rc-[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id);

async function readFreshRecord(id: string, url: string): Promise<Property | null> {
  try {
    const blob = await get(url, {access: "public", abortSignal: AbortSignal.timeout(5000)});
    if (!blob || blob.statusCode !== 200 || !blob.stream) return null;
    const item = await new Response(blob.stream).json() as Property;
    return item.id === id && Array.isArray(item.photos) && item.photos.length > 0 ? item : null;
  } catch {
    return null;
  }
}

export const getFreshListing = cache(async (id: string): Promise<Property | null> => {
  if (!isFreshId(id) || !process.env.BLOB_READ_WRITE_TOKEN) return null;
  try {
    const path = `${recordPrefix}${id}.json`;
    const objects = await list({prefix:path, limit:1, abortSignal:AbortSignal.timeout(5000)});
    const record = objects.blobs.find(blob => blob.pathname === path);
    return record ? readFreshRecord(id,record.url) : null;
  } catch {
    return null;
  }
});

export const listFreshListings = cache(async (): Promise<Property[]> => {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return [];
  try {
    const records: Array<{id:string;url:string}> = [];
    let cursor: string | undefined;
    do {
      const page = await list({ prefix: recordPrefix, cursor, limit: 100, abortSignal:AbortSignal.timeout(5000) });
      for (const blob of page.blobs) {
        const id = blob.pathname.slice(recordPrefix.length, -5);
        if (blob.pathname.endsWith(".json") && isFreshId(id)) records.push({id,url:blob.url});
      }
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor && records.length < 500);
    const properties: Property[] = [];
    for (let index = 0; index < records.length; index += 12) {
      const batch = await Promise.all(records.slice(index, index + 12).map(({id,url}) => readFreshRecord(id,url)));
      for (const property of batch) if (property) properties.push(property);
    }
    return properties.sort((a, b) => b.created_at.localeCompare(a.created_at));
  } catch {
    return [];
  }
});
