import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { rentersDB } from "@/lib/renters-db";
import { checkStaffSession, sameStaffOrigin, staffCookie } from "@/lib/staff/session";
import { normalizeIndianMobile, parseMobileBatch, insertSourcingContacts, resolveContactState, sourcingSources } from "@/lib/staff/sourcing";

function reply(data: Record<string, unknown>, status: number) {
  return NextResponse.json(data, { status, headers: {"Cache-Control":"private, no-store", "X-Robots-Tag":"noindex, nofollow"} });
}
export async function POST(request: NextRequest) {
  if (!sameStaffOrigin(request)) return reply({error:"Open the staff sourcing inbox to make changes."},403);
  if (!checkStaffSession((await cookies()).get(staffCookie)?.value)) return reply({error:"Sign in to Renters Club staff."},401);
  const db = rentersDB();
  if (!db) return reply({error:"Sourcing storage isn’t connected."},503);
  const length=Number(request.headers.get("content-length"));
  if (!length || length>16000) return reply({error:"This entry is too large."},413);
  const body=await request.formData().catch(()=>null);
  if (!body) return reply({error:"That form couldn’t be read."},400);
  function field(key: string, max: number) {
    const v=body!.get(key);
    if (v == null) return "";
    if (typeof v !== "string" || v.length>max) throw Error("A field is too long or invalid.");
    return v.trim();
  }
  try {
    const action=field("action",20);
    const now=new Date().toISOString();
    if (action==="add") {
      const source=field("source",30);
      if (!sourcingSources.some(s=>s===source)) return reply({error:"Choose the contact source."},400);
      const {phones,duplicateInBatch}=parseMobileBatch(field("phones",2000));
      const area=field("area",100);
      const reference=field("source_reference",160);
      const result=await db.prepare(insertSourcingContacts).bind(source,area,reference,now,JSON.stringify(phones)).all<{phone:string}>();
      return reply({ok:true,added:result.results.length,duplicates:phones.length-result.results.length+duplicateInBatch},201);
    }
    if (action==="update" || action==="remove") {
      const phone=normalizeIndianMobile(field("phone",20));
      if (!phone) return reply({error:"Choose a valid contact."},400);
      if (action==="remove") {
        await db.prepare("DELETE FROM staff_sourcing_contacts WHERE phone = ?").bind(phone).run();
        return reply({ok:true},200);
      }
      const state=resolveContactState(field("status",20),field("permission",12));
      const notes=field("notes",500);
      if (state.permission==="granted" && !notes) return reply({error:"Record how and when the contact opted in before granting WhatsApp permission."},400);
      const updated=await db.prepare("UPDATE staff_sourcing_contacts SET status=?,permission=?,notes=?,updated_at=? WHERE phone=? RETURNING phone").bind(state.status,state.permission,notes,now,phone).all<{phone:string}>();
      return updated.results.length ? reply({ok:true},200) : reply({error:"Contact not found."},404);
    }
    return reply({error:"Choose an action."},400);
  } catch (reason) {
    if (reason instanceof Error && /^(A field|Enter between|Check phone|Choose a valid)/.test(reason.message)) return reply({error:reason.message},400);
    return reply({error:"Couldn’t save this contact. Check that the sourcing migration has been applied."},503);
  }
}
