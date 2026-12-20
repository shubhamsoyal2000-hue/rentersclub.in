import { NextRequest, NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { googleCallback, googleConfig, transactionAge, transactionCookie } from "@/lib/staff/google";
import { staffIsConfigured } from "@/lib/staff/session";

export function GET(request:NextRequest) {
  const config=googleConfig();
  if (!config || request.headers.get("host") !== new URL(config.origin).host || !staffIsConfigured()) return new NextResponse("Google sign-in is unavailable.",{status:404,headers:{"Cache-Control":"no-store"}});
  const next=request.nextUrl.searchParams.get("next")==="leads" ? "leads" : "upload";
  const rand=()=>randomBytes(32).toString("base64url");
  const tx={state:rand(),nonce:rand(),verifier:rand(),next};
  const params=new URLSearchParams({
    client_id:config.id,redirect_uri:config.origin+googleCallback,response_type:"code",scope:"openid email",
    state:tx.state,nonce:tx.nonce,code_challenge:createHash("sha256").update(tx.verifier).digest("base64url"),code_challenge_method:"S256",prompt:"select_account",
  });
  const res=NextResponse.redirect("https://accounts.google.com/o/oauth2/v2/auth?"+params.toString(),303);
  res.cookies.set(transactionCookie,JSON.stringify(tx),{httpOnly:true,secure:true,sameSite:"lax",path:"/",maxAge:transactionAge});
  res.headers.set("Cache-Control","no-store");
  res.headers.set("Referrer-Policy","no-referrer");
  return res;
}
