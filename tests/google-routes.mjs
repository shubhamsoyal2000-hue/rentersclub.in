import { readFile,writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import {Miniflare,convertV4MiniflareOptions} from "miniflare";
const host="https://rentersclub.test",preview="https://preview.test";
const fallback=randomBytes(32).toString("base64url");
const cfg={RC_STAFF_ACCESS_KEY:fallback,RC_STAFF_ORIGIN:preview,RC_GOOGLE_ORIGIN:host,RC_GOOGLE_CLIENT_ID:"fixture.apps.googleusercontent.com",RC_GOOGLE_CLIENT_SECRET:"local-test-only",RC_GOOGLE_OWNER_EMAIL:"owner@example.test"};
const bundle=await readFile(".open-next/test-bundle.js","utf8");
// Miniflare's loopback transport supplies a tunnel Host; production Cloudflare
// supplies the public hostname. Normalize the emulator request at the boundary.
const end=bundle.lastIndexOf("export {");
assert.ok(end>0);
await writeFile(".open-next/google-test-worker.mjs",bundle.slice(0,end)+`
const originalFetch = worker_default.fetch;
worker_default.fetch = (request,env,ctx)=>{
 const fixed=new Request(request);
 fixed.headers.set("host",new URL(request.url).host);
 return originalFetch(fixed,env,ctx);
};
`+bundle.slice(end));
for(const disabled of [false,true]){
  const mf=new Miniflare(convertV4MiniflareOptions({
    scriptPath:".open-next/google-test-worker.mjs",modules:true,compatibilityDate:"2026-12-20",
    compatibilityFlags:["nodejs_compat","global_fetch_strictly_public"],d1Databases:{RENTALS_DB:"db"},port:0,
    bindings:{...cfg,RC_STAFF_KEY_DISABLED:disabled?"true":"false"},serviceBindings:{ASSETS:()=>new Response(null,{status:404})},
  }));
  try {
    const req=(path,options={})=>mf.dispatchFetch(host+path,{...options,redirect:"manual"});
    const publicPage=await (await req("/")).text();
    assert.doesNotMatch(publicPage,/Continue with Google|owner@example\.test/);
    for(const entry of ["/staff/upload","/staff/leads"]){
      const page=await (await req(entry)).text();
      assert.match(page,/Continue with Google/);
      assert.equal(page.includes("Staff access key"),!disabled);
    }
    const params=new URLSearchParams({key:fallback}).toString();
    const login=await req("/api/staff/session",{method:"POST",body:params,headers:{Origin:preview,"content-length":String(params.length),"content-type":"application/x-www-form-urlencoded"}});
    assert.equal(login.status,disabled?403:200);
    assert.equal((await mf.dispatchFetch(preview+"/api/staff/google/start",{redirect:"manual"})).status,404);
    const start=await req("/api/staff/google/start?next=leads");
    assert.equal(start.status,303);
    const url=new URL(start.headers.get("location"));
    assert.equal(url.origin,"https://accounts.google.com");
    assert.equal(url.searchParams.get("redirect_uri"),host+"/api/staff/google/callback");
    assert.equal(url.searchParams.get("code_challenge_method"),"S256");
    for(const name of ["code_challenge","nonce","state"]) assert.match(url.searchParams.get(name),/^[A-Za-z0-9_-]{43}$/);
    const tx=start.headers.get("set-cookie");
    assert.match(tx,/Secure/);assert.match(tx,/HttpOnly/);assert.match(tx,/SameSite=lax/i);
    const reject=await req("/api/staff/google/callback?code=fixture&state="+"a".repeat(43),{headers:{Cookie:tx.split(";")[0]}});
    assert.equal(reject.status,303);
    assert.match(reject.headers.get("location"),/google-return\?next=leads&error=signin/);
    assert.doesNotMatch(reject.headers.get("set-cookie"),/rc_staff=/);
    assert.match(reject.headers.get("set-cookie"),/Max-Age=0/);
  } finally {await mf.dispose();}
}
console.log("Google staff entry, exact origin, OAuth redirect, invalid state, fallback and public gates passed.");
