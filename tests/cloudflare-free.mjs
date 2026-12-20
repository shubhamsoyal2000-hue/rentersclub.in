import assert from "node:assert/strict";
import {randomBytes} from "node:crypto";
import {readFile} from "node:fs/promises";
import {Miniflare,convertV4MiniflareOptions} from "miniflare";
import sharp from "sharp";
import {cleanJpeg} from "../src/lib/staff/photo-bytes.ts";

const host="https://rentersclub.test";
const secret=randomBytes(32).toString("base64url");
const mf=new Miniflare(convertV4MiniflareOptions({
  scriptPath:process.env.TEST_WORKER_PATH || ".open-next/test-bundle.js",modules:true,
  compatibilityDate:"2026-12-20",compatibilityFlags:["nodejs_compat","global_fetch_strictly_public"],
  d1Databases:{RENTALS_DB:"renters-test-db"},port:0,
  bindings:{RC_STAFF_ACCESS_KEY:secret,RC_STAFF_ORIGIN:host,RC_COVER_EXPERIMENTS:"true"},
  serviceBindings:{ASSETS:()=>new Response(null,{status:404})},
}));
try {
  const db=await mf.getD1Database("RENTALS_DB");
  const sql=await readFile("migrations/0001_renters.sql","utf8");
  await db.batch(sql.split(";").map(s=>s.trim()).filter(Boolean).map(s=>db.prepare(s)));
  const req=async(path,options={}) => {
    if (!options.body) return mf.dispatchFetch(host+path,options);
    const serialized=new Request(host+path,options);
    const bytes=await serialized.arrayBuffer();
    const headers=Object.fromEntries(serialized.headers);
    headers["content-length"]=String(bytes.byteLength);
    return mf.dispatchFetch(host+path,{...options,body:Buffer.from(bytes),headers});
  };
  const origin={Origin:host};
  const draft=await req("/staff/upload");
  assert.equal(draft.status,200);
  assert.match(await draft.text(),/stay signed in for up to 30 days/i);
  const login=new FormData();
  login.set("key",secret);
  assert.equal((await req("/api/staff/session",{method:"POST",headers:{Origin:"https://elsewhere.test"},body:login})).status,403);
  const session=await req("/api/staff/session",{method:"POST",headers:origin,body:login});
  assert.equal(session.status,200,await session.clone().text());
  const cookieHeader=session.headers.get("set-cookie");
  assert.match(cookieHeader,/Max-Age=2592000/);
  assert.match(cookieHeader,/HttpOnly/);
  const cookie=cookieHeader.split(";")[0];
  const form=new FormData();
  const fields={title:"TEST ONLY sample 1RK",location:"Sample public area",rent:"16000",deposit:"16000",type:"1RK",furnishing:"Fully Furnished",availability:"Available",bathrooms:"1","floor / lift":"Second floor, no lift","lock-in":"6 months",balcony:"No",parking:"Yes",electricity:"₹10 per unit",amenities:"AC, Refrigerator"};
  for (const [name,value] of Object.entries(fields)) form.set(name,value);
  const picture=await sharp({create:{width:720,height:480,channels:3,background:"#738268"}}).webp().toBuffer();
  const jpeg = await sharp({create:{width:720,height:480,channels:3,background:"#967c67"}}).jpeg().toBuffer();
  for (let n=0;n<12;n++) {
    const webp=n%2===0;
    form.append("photos",new Blob([webp?picture:jpeg],{type:webp?"image/webp":"image/jpeg"}),webp?"fixture.webp":"fixture.jpg");
  }
  assert.equal((await req("/api/staff/publish",{method:"POST",headers:origin,body:form})).status,401);
  const published=await req("/api/staff/publish",{method:"POST",headers:{...origin,Cookie:cookie},body:form});
  assert.equal(published.status,201,await published.clone().text());
  const result=await published.json();
  const pid=result.path.split("/").pop();
  const listing=await (await req(result.path)).text();
  for (const text of ["TEST ONLY sample 1RK","Second floor, no lift","₹10 per unit","/12.jpg"]) assert.ok(listing.includes(text),text);
  const media=await req(`/media/${pid}/1.webp`);
  assert.equal(media.headers.get("content-type"),"image/webp");
  assert.deepEqual(Buffer.from(await media.arrayBuffer()),picture);
  const safari=await req(`/media/${pid}/12.jpg`);
  assert.equal(safari.headers.get("content-type"),"image/jpeg");
  assert.deepEqual(Buffer.from(await safari.arrayBuffer()),Buffer.from(cleanJpeg(Uint8Array.from(jpeg).buffer)));
  assert.equal((await req(`/media/${pid}/12.webp`)).status,404);
  for(const [path,want] of [["/",true],["/properties?type=1RK",true],["/properties?type=2BHK",false]]) {
    assert.equal((await (await req(path)).text()).includes(result.path),want,path);
  }
  for(const [session,kind] of [["a".repeat(32),"view"],["a".repeat(32),"click"],["a".repeat(32),"click"],["b".repeat(32),"view"]]) {
    const response=await req("/api/cover",{method:"POST",headers:{...origin,"Content-Type":"application/json"},body:JSON.stringify({id:pid,session,kind})});
    assert.equal(response.status,204,await response.clone().text());
  }
  const recorded=await db.prepare("SELECT arm,COUNT(*) AS views,SUM(clicked) AS clicks FROM cover_activity GROUP BY arm").all();
  assert.deepEqual(recorded.results,[{arm:0,views:1,clicks:1},{arm:1,views:1,clicks:0}]);
  console.log("Passed on local Cloudflare runtime: 30-day staff session, 12-image publication, exact bytes, filtering, and deduplicated A/B cover counts.");
} finally {
  await mf.dispose();
}
