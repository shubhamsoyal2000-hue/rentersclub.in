import { randomUUID } from "node:crypto";
import { del, put } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { photoPrefix, recordPrefix } from "@/lib/fresh-inventory";
import { maxPhotoBytes, maxPhotoCount, maxPublishBytes, parseListingFields } from "@/lib/staff/fields";
import { checkStaffSession, sameStaffOrigin, staffCookie, staffIsConfigured } from "@/lib/staff/session";

export const runtime = "nodejs";
export const maxDuration = 45;

export async function POST(request: NextRequest) {
  const fail = (error: string, status: number) => NextResponse.json({error}, {status});
  if (!sameStaffOrigin(request)) return fail("Open Renters Club first.", 403);
  if (!staffIsConfigured()) return fail("Staff uploads are not configured yet.", 503);
  if (!checkStaffSession(request.cookies.get(staffCookie)?.value)) return fail("Please sign in again.", 401);
  const size = Number(request.headers.get("content-length"));
  if (!size || size > maxPublishBytes) return fail("This submission is too large. Try fewer photos.", 413);

  const form = await request.formData().catch(() => null);
  if (!form) return fail("Couldn’t read the upload. Try again.", 400);
  let publicFields: ReturnType<typeof parseListingFields>;
  try {
    publicFields = parseListingFields(form);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Check the listing fields.", 400);
  }

  const photos = form.getAll("photos");
  if (!photos.length || photos.length > maxPhotoCount) return fail("Choose between 1 and 12 photos.", 400);
  const processed: Buffer[] = [];
  for (const photo of photos) {
    if (!(photo instanceof File) || photo.type !== "image/webp" || !photo.size || photo.size > maxPhotoBytes) {
      return fail("One photo was not prepared correctly. Remove and re-add it.", 400);
    }
    try {
      // Decode each image and write fresh pixels. Strip location and device metadata.
      const image = sharp(Buffer.from(await photo.arrayBuffer()), {limitInputPixels: 4_000_000, failOn: "error"});
      const metadata = await image.metadata();
      if (metadata.format !== "webp" || (metadata.pages ?? 1) !== 1) return fail("Use still photos only.", 400);
      processed.push(await image.resize({width:1400, height:1400, fit:"inside", withoutEnlargement:true}).webp({quality:83}).toBuffer());
    } catch {
      return fail("One image couldn’t be read. Remove and re-add it.", 400);
    }
  }

  const uuid = randomUUID();
  const id = `rc-${uuid}`;
  const stored: string[] = [];
  let recordWriteStarted = false;
  try {
    for (const [index, photo] of processed.entries()) {
      const path = `${photoPrefix}${id}/${index+1}.webp`;
      const result = await put(path, photo, {access:"public", contentType:"image/webp", addRandomSuffix:false});
      stored.push(result.url);
    }
    const now = new Date().toISOString();
    const property = {...publicFields, id, property_id: `RC-${uuid.slice(0,8).toUpperCase()}`, photos:stored, created_at:now, updated_at:now};
    recordWriteStarted = true;
    await put(`${recordPrefix}${id}.json`, JSON.stringify(property), {access:"public", contentType:"application/json", addRandomSuffix:false, cacheControlMaxAge:60});
    revalidatePath("/");
    revalidatePath("/properties");
    return NextResponse.json({path:`/properties/${id}`, code:property.property_id}, {status:201});
  } catch {
    if (!recordWriteStarted && stored.length) {
      await del(stored).catch(() => undefined);
    }
    // A timed-out record put may have succeeded; do not remove its images or retry automatically.
    return fail(recordWriteStarted ? "Couldn’t confirm publication. Check Browse rentals before retrying." : "Couldn’t store the photos. Try again.", 502);
  }
}
