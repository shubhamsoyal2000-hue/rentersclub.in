// Isolated route test. The Next/Cloudflare plumbing is mocked; real SQL uses Node SQLite.
import assert from "node:assert/strict";
import {registerHooks} from "node:module";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
const db=new DatabaseSync(":memory:");
db.exec(readFileSync(new URL("../migrations/0003_sourcing_contacts.sql",import.meta.url),"utf8"));
globalThis.sourcingTestDB={prepare(sql){return {bind(...params){const statement=db.prepare(sql);
  return {async all(){return {results:statement.all(...params)}},async run(){return statement.run(...params)}};
}}}};
globalThis.sourcingTestAuthorized=false;
const mocks = {
  "next/headers":'export async function cookies(){return {get(){return {value:globalThis.sourcingTestAuthorized?"valid":"invalid"}}}}',
  "next/server":'export const NextRequest=Request; export const NextResponse={json(data,options){return new Response(JSON.stringify(data),{...options,headers:{...options.headers,"content-type":"application/json"}})}}',
  "@/lib/renters-db":'export const rentersDB=()=>globalThis.sourcingTestDB;',
  "@/lib/staff/session":'export const staffCookie="rc_staff"; export const checkStaffSession=v=>v==="valid"; export const sameStaffOrigin=r=>r.headers.get("origin")==="https://renters.test";',
};
const core=new URL("../src/lib/staff/sourcing.ts",import.meta.url).href;
const hooks=registerHooks({resolve(specifier,context,next){if(specifier==="@/lib/staff/sourcing")return {url:core,shortCircuit:true};if(specifier in mocks)return {url:"data:text/javascript,"+encodeURIComponent(mocks[specifier]),shortCircuit:true};return next(specifier,context);}});
try{
 const {POST}=await import("../src/app/api/staff/sourcing/route.ts");
 async function post(data,origin="https://renters.test"){
   const body=new URLSearchParams(data).toString();
   const request=new Request("https://renters.test/api/staff/sourcing",{method:"POST",headers:{origin,"content-type":"application/x-www-form-urlencoded","content-length":String(Buffer.byteLength(body))},body});
   const res=await POST(request); return {status:res.status,body:await res.json(),cache:res.headers.get("cache-control")};
 }
 const add={action:"add",source:"To-Let board",area:"Sector 43",source_reference:"test fixture",phones:"9876543210\n+91 98765 43210\n8765432109"};
 assert.equal((await post(add)).status,401);
 globalThis.sourcingTestAuthorized=true;
 assert.equal((await post(add,"https://other.test")).status,403);
 assert.equal((await post({...add,phones:"not a phone"})).status,400);
 assert.equal((await post({...add,source:"unknown"})).status,400);
 let created=await post(add);
 assert.equal(created.status,201);
 assert.deepEqual(created.body,{ok:true,added:2,duplicates:1});
 assert.match(created.cache,/private, no-store/);
 assert.deepEqual((await post(add)).body,{ok:true,added:0,duplicates:3});
 const update={action:"update",phone:"9876543210",status:"owner",permission:"granted",notes:""};
 assert.equal((await post(update)).status,400);
 assert.equal((await post({...update,notes:"Opt-in recorded in fixture."})).status,200);
 assert.equal((await post(add)).body.added,0);
 assert.equal(db.prepare("SELECT permission FROM staff_sourcing_contacts WHERE phone=?").get("919876543210").permission,"granted");
 assert.equal((await post({...update,permission:"declined"})).status,200);
 const declined=db.prepare("SELECT status,permission FROM staff_sourcing_contacts WHERE phone=?").get("919876543210");
 assert.deepEqual({...declined},{status:"do not contact",permission:"declined"});
 assert.equal((await post({...update,phone:"9876543211",notes:"test"})).status,404);
 assert.equal((await post({action:"remove",phone:"9876543210"})).status,200);
 assert.equal(db.prepare("SELECT count(*) AS n FROM staff_sourcing_contacts").get().n,1);
 console.log("Passed route: session and same-origin gates, validation, private responses, duplicate count, consent evidence, opt-out, status and remove (isolated SQLite).");
}finally{hooks.deregister();db.close();delete globalThis.sourcingTestDB;delete globalThis.sourcingTestAuthorized;}
