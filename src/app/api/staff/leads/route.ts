import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { rentersDB } from "@/lib/renters-db";
import { checkStaffSession, sameStaffOrigin, staffCookie } from "@/lib/staff/session";
import { canonicalLeadUrl, istDateTime, leadAreas, leadChannels, leadStatuses, leadTypes, validDate } from "@/lib/staff/leads";

function reply(data: {error?:string; ok?:true}, status:number) {
  return NextResponse.json(data, {status,headers:{"Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow"}});
}

export async function POST(request: NextRequest) {
  if (!sameStaffOrigin(request)) return reply({error:"Open the staff inbox to make changes."},403);
  if (!checkStaffSession((await cookies()).get(staffCookie)?.value)) return reply({error:"Sign in to Renters Club staff."},401);
  const db = rentersDB();
  if (!db) return reply({error:"Lead storage isn’t connected."},503);
  const length = Number(request.headers.get("content-length"));
  if (!length || length > 16000) return reply({error:"This entry is too large."},413);
  const body = await request.formData().catch(() => null);
  if (!body) return reply({error:"That form couldn’t be read."},400);
  function field(key:string, limit:number) {
    const value = body!.get(key);
    if (value == null) return "";
    if (typeof value !== "string" || value.length > limit) throw Error("A field is too long or invalid.");
    return value.trim();
  }

  const now = new Date().toISOString();
  try {
    const action = field("action",20);
    if (action === "status" || action === "remove") {
      const id = field("id",36);
      if (!/^[0-9a-f-]{36}$/.test(id)) return reply({error:"Choose a valid lead."},400);
      if (action === "remove") {
        await db.prepare("DELETE FROM staff_leads WHERE id = ?").bind(id).run();
      } else {
        const status = leadStatuses.find(s => s === field("status",16));
        if (!status) return reply({error:"Choose a status."},400);
        await db.prepare("UPDATE staff_leads SET status = ?, owner_confirmed_at = CASE WHEN ? = 'confirmed' THEN ? ELSE owner_confirmed_at END, updated_at = ? WHERE id = ?")
          .bind(status,status,now,now,id).run();
      }
      return reply({ok:true},200);
    }
    if (action !== "add") return reply({error:"Choose an action."},400);
    const area = leadAreas.find(s => s === field("area",30));
    const propertyType = leadTypes.find(s => s === field("property_type",10));
    const channel = leadChannels.find(s => s === field("source_channel",20));
    const rentRaw = field("rent",8);
    if (!area || !propertyType || !channel || !/^\d{1,8}$/.test(rentRaw) || +rentRaw < 1 || +rentRaw > 10_000_000) {
      return reply({error:"Choose a launch area and whole-unit type, and enter monthly rent."},400);
    }
    const rawUrl = field("source_url",1200);
    const sourceUrl = rawUrl ? canonicalLeadUrl(rawUrl) : "";
    const reference = field("source_reference",140);
    if (!sourceUrl && !reference) return reply({error:"Add a post link or a unique channel reference."},400);
    const posted = field("source_posted_at",16);
    const postedAt = posted ? istDateTime(posted) : "";
    const available = field("available_from",10);
    if (available && !validDate(available)) return reply({error:"Enter a valid available-from date."},400);
    const contact = field("owner_contact",120);
    if (contact && field("permission",3) !== "yes") return reply({error:"Save contact details only if the owner volunteered them."},400);

    try {
      await db.prepare("INSERT INTO staff_leads (id,property_type,area,rent,source_channel,source_url,source_reference,source_posted_at,available_from,owner_contact,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)")
        .bind(crypto.randomUUID(),propertyType,area,+rentRaw,channel,sourceUrl,reference,postedAt,available,contact,now,now).run();
    } catch (reason) {
      if (String(reason).includes("UNIQUE constraint failed")) return reply({error:"This source post or reference is already in the inbox."},409);
      return reply({error:"Couldn’t save this lead. Confirm the inbox migration has been applied."},503);
    }
    return reply({ok:true},201);
  } catch (reason) {
    if (reason instanceof Error && /^(A field|Enter a|Use a|The post)/.test(reason.message)) return reply({error:reason.message},400);
    return reply({error:"Couldn’t update the inbox."},503);
  }
}
