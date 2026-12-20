import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { googleCallback,googleConfig,transactionCookie,verifyGoogleOwner } from "@/lib/staff/google";
import { staffCookie, staffIsConfigured,createStaffSession,staffSessionAge } from "@/lib/staff/session";

export async function GET(request:NextRequest) {
  const config=googleConfig();
  if (!config || request.headers.get("host") !== new URL(config.origin).host || !staffIsConfigured()) return new NextResponse("Google sign-in is unavailable.",{status:404,headers:{"Cache-Control":"no-store"}});
  let destination="upload";
  const finish=(ok:boolean)=>{
    const response=NextResponse.redirect(config.origin+"/staff/google-return?next="+destination+(ok ? "" : "&error=signin"),303);
    response.headers.set("Cache-Control","no-store");
    response.headers.set("Referrer-Policy","no-referrer");
    response.cookies.set(transactionCookie,"",{httpOnly:true,secure:true,sameSite:"lax",path:"/",maxAge:0});
    if (ok) response.cookies.set(staffCookie,createStaffSession("google"),{httpOnly:true,secure:true,sameSite:"strict",path:"/",maxAge:staffSessionAge});
    return response;
  };
  try {
    const tx=JSON.parse(request.cookies.get(transactionCookie)?.value ?? "null");
    if (tx?.next==="leads") destination="leads";
    const query=request.nextUrl.searchParams;
    const state=query.get("state");
    const code=query.get("code");
    if (!tx || !state || !code || code.length>2048 || query.has("error") ||
        ![tx.state,tx.nonce,tx.verifier,state].every(x=>typeof x==="string" && /^[A-Za-z0-9_-]{43}$/.test(x)) ||
        !timingSafeEqual(Buffer.from(state),Buffer.from(tx.state))) return finish(false);
    const response=await fetch("https://oauth2.googleapis.com/token",{
      method:"POST",redirect:"error",cache:"no-store",signal:AbortSignal.timeout(7000),
      headers:{"Content-Type":"application/x-www-form-urlencoded"},
      body:new URLSearchParams({code,client_id:config.id,client_secret:config.secret,redirect_uri:config.origin+googleCallback,grant_type:"authorization_code",code_verifier:tx.verifier}),
    });
    if (!response.ok) return finish(false);
    const data=await response.json() as {id_token?:unknown};
    if (typeof data.id_token!=="string" || data.id_token.length>12000) return finish(false);
    await verifyGoogleOwner(data.id_token,config.id,config.email,tx.nonce);
    return finish(true);
  } catch {
    return finish(false);
  }
}
