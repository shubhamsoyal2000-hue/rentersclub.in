import { isFreshId } from "@/lib/fresh-inventory";
import { rentersDB } from "@/lib/renters-db";

export async function GET(_request: Request, context: RouteContext<"/media/[listing]/[photo]">) {
  const {listing,photo} = await context.params;
  const db = rentersDB();
  const match = /^(12|11|10|[1-9])\.webp$/.exec(photo);
  if (!db || !isFreshId(listing) || !match) return new Response(null,{status:404});
  try {
    const row = await db.prepare("SELECT bytes FROM rental_photos WHERE listing_id = ? AND position = ?")
      .bind(listing,Number(match[1])).first<{bytes:number[]}>();
    if (!row) return new Response(null,{status:404});
    return new Response(Uint8Array.from(row.bytes),{headers:{
      "Content-Type":"image/webp","Cache-Control":"public, max-age=3600","X-Content-Type-Options":"nosniff",
    }});
  } catch {
    return new Response(null,{status:503});
  }
}
