import assert from "node:assert/strict";
import {randomBytes} from "node:crypto";
import {readFile} from "node:fs/promises";
import {Miniflare,convertV4MiniflareOptions} from "miniflare";

const host="https://rentersclub.test";
const secret=randomBytes(32).toString("base64url");
const mf=new Miniflare(convertV4MiniflareOptions({
  scriptPath:process.env.TEST_WORKER_PATH || ".open-next/test-bundle.js",modules:true,
  compatibilityDate:"2026-12-20",compatibilityFlags:["nodejs_compat","global_fetch_strictly_public"],
  d1Databases:{RENTALS_DB:"sourcing-test-db"},port:0,
  bindings:{RC_STAFF_ACCESS_KEY:secret,RC_STAFF_ORIGIN:host},
  serviceBindings:{ASSETS:()=>new Response(null,{status:404})},
}));
try{
 const db=await mf.getD1Database("RENTALS_DB");
 for(const name of ["0001_renters","0002_private_leads","0003_sourcing_contacts"]){
  const sql=await readFile("migrations/"+name+".sql","utf8");
  await db.batch(sql.split(";").map(s=>s.trim()).filter(Boolean).map(s=>db.prepare(s)));
 }
 const req=async(path,options={})=>{
   if(!options.body)return mf.dispatchFetch(host+path,options);
   const serialized=new Request(host+path,options);
   const bytes=await serialized.arrayBuffer();
   const headers=Object.fromEntries(serialized.headers);headers["content-length"]=String(bytes.byteLength);
   return mf.dispatchFetch(host+path,{...options,body:Buffer.from(bytes),headers});
 };
 const post=(data,cookie,origin=host,path="/api/staff/sourcing")=>{
   const form=new FormData();for(const [k,v] of Object.entries(data))form.set(k,v);
   return req(path,{method:"POST",headers:{Origin:origin,...(cookie?{Cookie:cookie}:{})},body:form});
 };
 const batch={action:"add",source:"To-Let board",area:"Sector 43",source_reference:"private-sourcing-fixture",phones:"9876543210\n+91 98765 43210\n8765432109"};
 assert.equal((await post(batch)).status,401);
 assert.equal((await post(batch,undefined,"https://elsewhere.test")).status,403);
 const session=await post({key:secret},undefined,host,"/api/staff/session");
 assert.equal(session.status,200);
 const cookie=session.headers.get("set-cookie").split(";")[0];
 const created=await post(batch,cookie);
 assert.equal(created.status,201,await created.clone().text());
 assert.deepEqual(await created.json(),{ok:true,added:2,duplicates:1});
 assert.match(created.headers.get("cache-control"),/private, no-store/);
 assert.deepEqual(await (await post(batch,cookie)).json(),{ok:true,added:0,duplicates:3});
 for(const path of ["/","/properties","/staff/leads","/staff/sourcing"]){
   const response=await req(path);
   assert.doesNotMatch(await response.text(),/private-sourcing-fixture|98765\s?43210/);
 }
 const page=await req("/staff/sourcing",{headers:{Cookie:cookie}});
 assert.equal(page.status,200);
 assert.match(await page.text(),/private-sourcing-fixture/);
 const update={action:"update",phone:"9876543210",status:"owner",permission:"granted",notes:"verified opt-in fixture"};
 assert.equal((await post({...update,notes:""},cookie)).status,400);
 assert.equal((await post(update,cookie)).status,200);
 assert.equal((await post({...update,permission:"declined"},cookie)).status,200);
 const c=await db.prepare("SELECT status, permission FROM staff_sourcing_contacts WHERE phone=?").bind("919876543210").first();
 assert.equal(c.status,"do not contact");assert.equal(c.permission,"declined");
 assert.equal((await post({action:"remove",phone:"9876543210"},cookie)).status,200);
 assert.equal((await db.prepare("SELECT COUNT(*) AS total FROM staff_sourcing_contacts").first()).total,1);
 assert.equal((await db.prepare("SELECT COUNT(*) AS total FROM listings").first()).total,0);
 assert.equal((await db.prepare("SELECT COUNT(*) AS total FROM staff_leads").first()).total,0);
 console.log("Passed Worker: private contact queue, unauthenticated rejection, duplicates, consent, opt-out, removal, no public listing or lead creation.");
}finally{await mf.dispose();}
