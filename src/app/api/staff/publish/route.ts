import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { rentersDB } from "@/lib/renters-db";
import { cleanJpeg } from "@/lib/staff/photo-bytes";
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
  const db = rentersDB();
  if (!db) return fail("Staff uploads are not configured yet.", 503);
  const processed: {bytes:ArrayBuffer; ext:"jpg"|"webp"}[] = [];
  for (const photo of photos) {
    if (!(photo instanceof File) || !["image/jpeg","image/webp"].includes(photo.type) || photo.size < 16 || photo.size > maxPhotoBytes) {
      return fail("One photo was not prepared correctly. Remove and re-add it.", 400);
    }
    try {
      // The uploader emits a new WebP canvas encoding without the original metadata.
      // Only allow bounded, single-frame WebP with no EXIF, ICC or XMP data.
      const body = await photo.arrayBuffer();
      if(photo.type === "image/jpeg"){
        const clean=cleanJpeg(body);
        if(!clean) return fail("One JPEG wasn’t a supported still photo. Re-add it from your photo library.",400);
        processed.push({bytes:clean,ext:"jpg"});
        continue;
      }
      const view = new DataView(body);
      if (view.getUint32(0) !== 0x52494646 || view.getUint32(4,true)+8 !== body.byteLength ||
          view.getUint32(8) !== 0x57454250) return fail("Invalid WebP image.",400);
      let images = 0;
      let pos = 12;
      for (; pos + 8 <= view.byteLength;) {
        const tag = view.getUint32(pos);
        const length = view.getUint32(pos+4,true);
        if (!length || pos + 8 + length > view.byteLength) return fail("Invalid WebP image.",400);
        if (tag === 0x56503820 || tag === 0x5650384c) images++;
        else if (tag !== 0x56503858 && tag !== 0x414c5048) return fail("Choose a single-frame photo without metadata.",400);
        pos += 8+length+(length%2);
      }
      if (pos !== view.byteLength || images !== 1) return fail("Invalid WebP image.",400);
      processed.push({bytes:body,ext:"webp"});
    } catch {
      return fail("One image couldn’t be read. Remove and re-add it.", 400);
    }
  }

  const uuid = randomUUID();
  const id = `rc-${uuid}`;
  const now = new Date().toISOString();
  const urls = processed.map((value,i) => `/media/${id}/${i+1}.${value.ext}`);
  const property = {...publicFields, id, property_id: `RC-${uuid.slice(0,8).toUpperCase()}`, photos:urls, created_at:now, updated_at:now};
  try {
    await db.batch([
      db.prepare("INSERT INTO listings(id, payload, published_at) VALUES (?, ?, ?)").bind(id,JSON.stringify(property),now),
      ...processed.map((photo,index) =>
        db.prepare("INSERT INTO rental_photos(listing_id, position, bytes) VALUES (?, ?, ?)").bind(id,index+1,photo.bytes)
      ),
    ]);
  } catch {
    return fail("Couldn’t confirm publication. Check Browse rentals before retrying.", 502);
  }
  revalidatePath("/");
  revalidatePath("/properties");
  return NextResponse.json({path:`/properties/${id}`, code:property.property_id}, {status:201});
}
