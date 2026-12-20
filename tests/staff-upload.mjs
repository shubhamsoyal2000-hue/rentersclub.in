import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import sharp from "sharp";

const objects = new Map();
const blobServer = createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  const path = url.searchParams.get("pathname");
  if (process.env.RC_TEST_LOG) console.error("fixture",req.method,req.url);
  const desc = p => ({
    pathname:p, url:p.startsWith("fresh-v1/records/") ? `http://127.0.0.1:${blobServer.address().port}/${p}` : `https://teststore.public.blob.vercel-storage.com/${p}`,
    downloadUrl:`https://teststore.public.blob.vercel-storage.com/${p}?download=1`,
    size:objects.get(p).bytes.length, uploadedAt:new Date().toISOString(), etag:'fixture',
  });
  if (req.method === "PUT" && path) {
    const chunks = [];
    for await (const block of req) chunks.push(block);
    objects.set(path,{bytes:Buffer.concat(chunks), type:req.headers["x-content-type"]});
    res.setHeader("content-type","application/json");
    res.end(JSON.stringify(desc(path)));
  } else if (url.pathname === "/" && req.method === "GET") {
    res.setHeader("content-type","application/json");
    res.end(JSON.stringify({hasMore:false,blobs:[...objects.keys()].filter(k => k.startsWith(url.searchParams.get("prefix") || "")).map(desc)}));
  } else {
    const object = objects.get(url.pathname.slice(1));
    if (!object) res.statusCode = 404;
    else res.setHeader("content-type",object.type || "application/octet-stream");
    res.end(object?.bytes || "");
  }
});
await new Promise(resolve => blobServer.listen(0, "127.0.0.1",resolve));
const origin = "http://127.0.0.1:3108";
const key = randomBytes(32).toString("base64url");
const child = spawn(process.execPath, [
  "node_modules/next/dist/bin/next", "start", "--hostname","127.0.0.1","--port","3108",
], {
  env:{...process.env, RC_STAFF_ORIGIN:origin, RC_STAFF_ACCESS_KEY:key, BLOB_READ_WRITE_TOKEN:"vercel_blob_rw_teststore_dummy",
    VERCEL_BLOB_API_URL:`http://127.0.0.1:${blobServer.address().port}`, NEXT_PUBLIC_RENTAL_LISTINGS_ENABLED:"false", RC_COVER_EXPERIMENTS:"false"},
  stdio:process.env.RC_TEST_LOG ? "inherit" : "ignore",
});
try {
  for (let i=0; i<25; i++) {
    try { if ((await fetch(origin+"/staff/upload")).ok) break; } catch {}
    await new Promise(resolve => setTimeout(resolve,200));
  }
  const page = await (await fetch(origin+"/staff/upload")).text();
  assert.match(page,/30 days/);
  const call = (path,data,cookie,originHeader=origin,method="POST") =>
    fetch(origin+path, {method,body:data,headers:{Origin:originHeader,...(cookie ? {Cookie:cookie}:{})}});
  const login = new FormData(); login.set("key",key);
  assert.equal((await call("/api/staff/session",login,null,"https://example.com")).status,403);
  const session = await call("/api/staff/session",login);
  assert.equal(session.status,200);
  const header = session.headers.get("set-cookie");
  assert.match(header,/Max-Age=2592000/i);
  assert.match(header,/HttpOnly/i);
  assert.match(header,/SameSite=strict/i);
  const cookie = header.split(";")[0];
  assert.match(await (await fetch(origin+"/staff/upload",{headers:{Cookie:cookie}})).text(),/Choose photos/);
  const form = new FormData();
  const data = {title:"Fixture furnished 1RK",location:"Fixture public block",rent:"16000",deposit:"16000",type:"1RK",furnishing:"Fully Furnished",availability:"Available",bathrooms:"1","floor / lift":"Second floor, no lift","lock-in":"6 months",balcony:"No",parking:"Yes",electricity:"₹10 per unit",amenities:"AC, Refrigerator"};
  for (const [k,v] of Object.entries(data)) form.set(k,v);
  assert.equal((await call("/api/staff/publish",form)).status,401);
  assert.equal((await call("/api/staff/publish",form,cookie)).status,400);
  assert.equal(objects.size,0);
  // Generate two distinct, metadata-free mock photos. Never touch real user images.
  for (const background of ["#96856e","#556b55"]) {
    const img = await sharp({create:{width:64,height:48,channels:3,background}}).webp().toBuffer();
    form.append("photos",new Blob([img],{type:"image/webp"}),"sample.webp");
  }
  const publish = await call("/api/staff/publish",form,cookie);
  assert.equal(publish.status,201,await publish.clone().text());
  const result = await publish.json();
  assert.match(result.path,/^\/properties\/rc-/);
  assert.equal(objects.size,3);
  const url = origin+result.path;
  const details = await (await fetch(url)).text();
  for (const phrase of ["Fixture furnished 1RK","Second floor, no lift","6 months","₹10 per unit","Brokerage on closure","/1.webp","/2.webp"]) assert.ok(details.includes(phrase),phrase);
  assert.ok((await (await fetch(origin+"/properties?type=1RK")).text()).includes(result.path));
  assert.ok(!(await (await fetch(origin+"/properties?type=2BHK")).text()).includes(result.path));
  assert.ok((await (await fetch(origin+"/")).text()).includes(result.path));
  const shortLink = await fetch(origin+"/p/"+result.code, {redirect:"manual"});
  assert.ok((shortLink.headers.get("location")||await shortLink.text()).includes(result.path));
  const logout = await call("/api/staff/session",undefined,cookie,origin,"DELETE");
  assert.match(logout.headers.get("set-cookie"),/rc_staff=;.*Expires=/i);
  console.log("Staff sign-in persistence, access control, repeat listing publication, two images and public routes passed.");
} finally {
  child.kill();
  blobServer.close();
}
