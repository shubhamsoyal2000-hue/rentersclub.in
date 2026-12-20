import { NextRequest, NextResponse } from "next/server";
import { checkStaffKey, createStaffSession, sameStaffOrigin, staffCookie, staffIsConfigured, staffKeyEnabled, staffSessionAge } from "@/lib/staff/session";

export async function POST(request: NextRequest) {
  if (!sameStaffOrigin(request)) return NextResponse.json({error: "Open Renters Club first."}, {status:403});
  if (!staffIsConfigured()) return NextResponse.json({error:"Staff uploads are not configured yet."}, {status:503});
  if (!staffKeyEnabled()) return NextResponse.json({error:"Use Google to sign in."}, {status:403});
  const size = Number(request.headers.get("content-length"));
  if (!size || size > 2048) return NextResponse.json({error:"Invalid sign-in request."}, {status:400});
  const form = await request.formData().catch(() => null);
  const key = form?.get("key");
  if (typeof key !== "string" || !checkStaffKey(key.trim())) {
    return NextResponse.json({error:"That access key didn’t match."}, {status:401});
  }
  const response = NextResponse.json({ok:true});
  response.cookies.set(staffCookie, createStaffSession(), {httpOnly:true, secure:request.nextUrl.protocol === "https:" || process.env.VERCEL === "1", sameSite:"strict", path:"/", maxAge:staffSessionAge});
  response.headers.set("Cache-Control","no-store");
  return response;
}

export async function DELETE(request: NextRequest) {
  if (!sameStaffOrigin(request)) return NextResponse.json({error:"Open Renters Club first."}, {status:403});
  const response = NextResponse.json({ok:true});
  response.cookies.delete(staffCookie);
  return response;
}
