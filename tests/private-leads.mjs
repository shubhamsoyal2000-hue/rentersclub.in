import assert from "node:assert/strict";
import {randomBytes} from "node:crypto";
import {readFile} from "node:fs/promises";
import {Miniflare,convertV4MiniflareOptions} from "miniflare";

const host="https://rentersclub.test";
const secret=randomBytes(32).toString("base64url");
const mf=new Miniflare(convertV4MiniflareOptions({
  scriptPath:process.env.TEST_WORKER_PATH || ".open-next/test-bundle.js",modules:true,
  compatibilityDate:"2026-12-20",compatibilityFlags:["nodejs_compat","global_fetch_strictly_public"],
  d1Databases:{RENTALS_DB:"renters-test-db"},port:0,
  bindings:{RC_STAFF_ACCESS_KEY:secret,RC_STAFF_ORIGIN:host},
  serviceBindings:{ASSETS:()=>new Response(null,{status:404})},
}));
try {
  const db=await mf.getD1Database("RENTALS_DB");
  for (const name of ["0001_renters","0002_private_leads"]) {
    const sql=await readFile("migrations/"+name+".sql","utf8");
    await db.batch(sql.split(";").map(s=>s.trim()).filter(Boolean).map(s=>db.prepare(s)));
  }
  const req=async(path,options={}) => {
    if (!options.body) return mf.dispatchFetch(host+path,options);
    const serialized=new Request(host+path,options);
    const bytes=await serialized.arrayBuffer();
    const headers=Object.fromEntries(serialized.headers);
    headers["content-length"]=String(bytes.byteLength);
    return mf.dispatchFetch(host+path,{...options,body:Buffer.from(bytes),headers});
  };
  const post=(data,cookie,origin=host,path="/api/staff/leads") => {
    const form=new FormData();
    for (const [k,v] of Object.entries(data)) form.set(k,v);
    return req(path,{method:"POST",headers:{Origin:origin,...(cookie ? {Cookie:cookie} : {})},body:form});
  };
  const fixture={action:"add",area:"Sector 43",property_type:"1RK",rent:"16000",source_channel:"Facebook",source_url:"https://www.facebook.com/groups/example/posts/123/?utm_source=fixture",source_reference:"fixture brokerage area",source_posted_at:"2026-01-02T12:45",available_from:"2028-01-01",owner_contact:"fixture-owner@example.test",permission:"yes"};
  assert.equal((await post(fixture)).status,401);
  assert.equal((await post(fixture,undefined,"https://elsewhere.test")).status,403);
  const session=await post({key:secret},undefined,host,"/api/staff/session");
  assert.equal(session.status,200);
  const cookie=session.headers.get("set-cookie").split(";")[0];
  assert.equal((await post({...fixture,area:"Delhi"},cookie)).status,400);
  assert.equal((await post({...fixture,property_type:"PG"},cookie)).status,400);
  assert.equal((await post({...fixture,permission:""},cookie)).status,400);
  assert.equal((await post({...fixture,source_url:"javascript:alert(1)"},cookie)).status,400);
  const made=await post(fixture,cookie);
  assert.equal(made.status,201,await made.clone().text());
  assert.match(made.headers.get("cache-control"),/no-store/);
  assert.equal((await post({...fixture,source_url:"https://m.facebook.com/groups/example/posts/123?fbclid=sample#comment"},cookie)).status,409);
  const lead=await db.prepare("SELECT * FROM staff_leads").first();
  assert.equal(lead.status,"new");
  assert.equal(lead.source_posted_at,"2026-01-02T07:15:00.000Z");
  assert.equal(lead.available_from,"2028-01-01");
  assert.equal(lead.owner_confirmed_at,"");
  for (const path of ["/","/properties","/staff/leads"]) {
    assert.doesNotMatch(await (await req(path)).text(),/fixture-owner@example\.test|fixture brokerage area/);
  }
  const read=async()=>req("/staff/leads",{headers:{Cookie:cookie}});
  const staffPage=await read();
  assert.match(staffPage.headers.get("cache-control") || "",/no-store|private/);
  assert.match(await staffPage.text(),/fixture-owner@example\.test/);
  assert.equal((await post({action:"status",id:lead.id,status:"contacted"},cookie)).status,200);
  assert.equal((await db.prepare("SELECT status FROM staff_leads WHERE id = ?").bind(lead.id).first()).status,"contacted");
  assert.equal((await post({action:"status",id:lead.id,status:"confirmed"},cookie)).status,200);
  assert.match(await (await read()).text(),/Recently confirmed/);
  for (const [hours,label] of [[48,"Recheck due"],[72,"Overdue"]]) {
    const stamp=new Date(Date.now()-hours*3600000-10).toISOString();
    await db.prepare("UPDATE staff_leads SET owner_confirmed_at=? WHERE id=?").bind(stamp,lead.id).run();
    assert.match(await (await read()).text(),new RegExp(label));
  }
  assert.equal((await post({action:"status",id:lead.id,status:"on hold"},cookie)).status,200);
  assert.match(await (await read()).text(),/Not active/);
  assert.equal((await post({action:"status",id:lead.id,status:"rented"},cookie)).status,200);
  assert.match(await (await read()).text(),/Rented/);
  assert.equal((await post({action:"remove",id:lead.id},cookie)).status,200);
  assert.doesNotMatch(await (await read()).text(),/fixture-owner@example\.test/);
  assert.equal((await db.prepare("SELECT COUNT(*) AS total FROM listings").first()).total,0);
  console.log("Passed: staff-only storage, canonical dedupe, IST dates, permission, statuses, 48/72h recheck, privacy, removal, no publication.");
} finally { await mf.dispose(); }
