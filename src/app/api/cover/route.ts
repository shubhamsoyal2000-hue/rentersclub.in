import { NextRequest, NextResponse } from "next/server";
import { coverArm } from "@/lib/cover-metrics";
import { experimentOpen, recordCoverEvent } from "@/lib/cover-store";
import { getFreshListing, isFreshId } from "@/lib/fresh-inventory";
import { sameStaffOrigin } from "@/lib/staff/session";

export async function POST(request: NextRequest) {
  const empty = (status: number) => new NextResponse(null, {status});
  const size = Number(request.headers.get("content-length"));
  if (!sameStaffOrigin(request)) return empty(403);
  if (size < 1 || size > 700) return empty(400);
  const event = await request.json().catch(() => null);
  if (!event || typeof event.id !== "string" || !isFreshId(event.id) ||
      typeof event.session !== "string" || !/^[a-f0-9]{32}$/.test(event.session) ||
      (event.kind !== "view" && event.kind !== "click")) return empty(400);
  const property = await getFreshListing(event.id);
  if (!property || !experimentOpen(property)) return empty(204);
  try {
    await recordCoverEvent(event.id,event.session,coverArm(event.session),event.kind);
    return empty(204);
  } catch {
    return empty(503);
  }
}
