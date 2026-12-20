import { cookies, headers } from "next/headers";
import Link from "next/link";
import type { Metadata } from "next";
import { rentersDB } from "@/lib/renters-db";
import { checkStaffSession, staffCookie, staffIsConfigured, staffKeyEnabled } from "@/lib/staff/session";
import { freshness, leadAreas, leadChannels, leadStatuses, leadTypes, type Lead } from "@/lib/staff/leads";
import { googleConfig } from "@/lib/staff/google";
import GoogleStaffButton from "@/components/GoogleStaffButton";
import LeadForm from "./actions";

export const dynamic = "force-dynamic";
export const metadata:Metadata = {title:"Private lead inbox",robots:{index:false,follow:false}};

const input = "mt-1 block w-full rounded-xl border border-[#bac2b5] bg-white p-2.5 text-base";
const button = "min-h-11 rounded-xl border border-[#bac2b5] bg-white px-3 text-sm font-semibold";
const labels = {new:"New",contacted:"Owner contacted",confirmed:"Confirmed", "on hold":"On hold",rented:"Rented"};
const freshnessLabels = {overdue:"Overdue · 72h+",due:"Recheck due · 48h+",fresh:"Recently confirmed",unverified:"Not confirmed",paused:"Not active"};
const dateTime = new Intl.DateTimeFormat("en-IN",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Kolkata"});
const dateOnly = new Intl.DateTimeFormat("en-IN",{dateStyle:"medium",timeZone:"Asia/Kolkata"});
const displayTime = (v:string) => v ? dateTime.format(new Date(v)) + " IST" : "Not recorded";
const displayDate = (v:string) => v ? dateOnly.format(new Date(v+"T00:00:00Z")) : "Not recorded";

export default async function LeadPage() {
  const ready = staffIsConfigured();
  const google = googleConfig();
  const showGoogle = Boolean(google && (await headers()).get("host") === new URL(google.origin).host);
  const signedIn = ready && checkStaffSession((await cookies()).get(staffCookie)?.value);
  let leads: Lead[] = [];
  let storageReady = false;
  if (signedIn) {
    try {
      const db = rentersDB();
      const query = await db?.prepare("SELECT id,area,property_type,rent,source_channel,source_url,source_reference,source_posted_at,available_from,owner_contact,status,owner_confirmed_at FROM staff_leads ORDER BY updated_at DESC LIMIT 200").all<Lead>();
      if (query) { storageReady=true; leads=query.results; }
    } catch { /* No sensitive storage errors in UI. */ }
  }
  const statuses = {overdue:0,due:1,unverified:2,fresh:3,paused:4};
  const now = Date.now();
  leads.sort((a,b)=>statuses[freshness(a,now)]-statuses[freshness(b,now)]);
  const due=leads.filter(l=>freshness(l,now)==="due").length;
  const overdue=leads.filter(l=>freshness(l,now)==="overdue").length;

  return <main className="min-h-screen bg-[#f8f5ed] px-4 py-7 text-[#183e33] sm:py-12">
    <div className="mx-auto max-w-3xl">
      <p className="rc-kicker mb-2">Renters Club · Staff only</p>
      <h1 className="rc-display text-4xl">Private lead inbox</h1>
      <p className="mt-2 text-sm">Gurgaon · Sushant Lok Phase 1 and Sector 43 first; Sector 52 for expansion.</p>
      {!ready && <p className="mt-6 rounded-2xl border bg-white p-4">Staff access isn’t set up here yet.</p>}
      {ready && !signedIn && <div className="mt-6 rounded-2xl border bg-white p-4">
        {showGoogle && <GoogleStaffButton destination="leads" />}
        {staffKeyEnabled() && <LeadForm route="/api/staff/session">
          <label className="block">Staff access key<input type="password" name="key" required autoComplete="current-password" className={input}/></label>
          <p className="my-3 text-sm">Sign in once per browser for up to 30 days. This also signs you in to the photo uploader.</p>
          <button type="submit" className={button}>Sign in</button>
        </LeadForm>}
      </div>}
      {signedIn && <div className="my-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-4"><Link href="/staff/upload" className="underline">Open photo uploader</Link><Link href="/staff/sourcing" className="underline">Contact intake</Link><Link href="/staff/campaigns" className="underline">Listing campaigns</Link></div>
        <LeadForm route="/api/staff/session" method="DELETE"><button type="submit" className={button}>Sign out</button></LeadForm>
      </div>}
      {signedIn && !storageReady && <p className="mt-6 rounded-xl border bg-white p-4">The inbox is unavailable. Check that the private-leads migration has been applied.</p>}
      {signedIn && storageReady && <>
        <section className="my-5 rounded-2xl border bg-white p-4">
          <h2 className="font-semibold">Save an owner lead</h2>
          <p className="my-2 text-sm">Add whole rental units only. Nothing here publishes a listing or sends a message.</p>
          <LeadForm>
            <input type="hidden" name="action" value="add"/>
            <div className="grid gap-3 sm:grid-cols-2">
              <label>Area<select required name="area" className={input}>{leadAreas.map(area=><option key={area}>{area}</option>)}</select></label>
              <label>Unit type<select required name="property_type" className={input}>{leadTypes.map(type=><option key={type}>{type}</option>)}</select></label>
              <label>Monthly rent (₹)<input required type="number" inputMode="numeric" min="1" max="10000000" name="rent" className={input}/></label>
              <label>Source channel<select required name="source_channel" className={input}>{leadChannels.map(channel=><option key={channel}>{channel}</option>)}</select></label>
              <label className="sm:col-span-2">Original post link<input type="url" name="source_url" maxLength={1200} className={input} placeholder="https://…"/></label>
              <label className="sm:col-span-2">Source handle or reference<input name="source_reference" maxLength={140} className={input} placeholder="Use a unique reference if there’s no post link"/></label>
              <label>Source posted at (IST)<input type="datetime-local" name="source_posted_at" className={input}/></label>
              <label>Available from<input type="date" name="available_from" className={input}/></label>
              <label className="sm:col-span-2">Owner contact, if volunteered<input name="owner_contact" maxLength={120} className={input} autoComplete="off"/></label>
              <label className="sm:col-span-2 flex items-start gap-2 text-sm"><input type="checkbox" name="permission" value="yes" className="mt-1"/>The owner shared this contact with us voluntarily.</label>
            </div>
            <button type="submit" className={`${button} mt-4 bg-[#183e33] text-white`}>Save lead</button>
          </LeadForm>
        </section>
        <section aria-label="Lead queue">
          <h2 className="text-xl font-semibold">Lead queue</h2>
          <p className="my-2 text-sm">{due} due · {overdue} overdue. Recheck before a viewing. Only mark Confirmed after the owner says it’s still available.</p>
          {!leads.length && <p className="rounded-xl border bg-white p-4">No leads yet.</p>}
          {leads.length===200 && <p className="my-3 text-sm">Showing the 200 most recently updated leads.</p>}
          <ul className="grid gap-3">
            {leads.map(lead=><li key={lead.id} className="break-words rounded-2xl border bg-white p-4">
              <div className="flex flex-wrap justify-between gap-2"><h3 className="font-semibold">{lead.property_type} · {lead.area} · ₹{lead.rent.toLocaleString("en-IN")}</h3><span className="text-sm">{labels[lead.status]} · {freshnessLabels[freshness(lead,now)]}</span></div>
              <dl className="my-3 grid gap-2 text-sm sm:grid-cols-2">
                <div><dt className="font-semibold">Source</dt><dd>{lead.source_channel}{lead.source_reference ? " · "+lead.source_reference : ""}{lead.source_url && <> · <a href={lead.source_url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className="underline">Open original post</a></>}</dd></div>
                <div><dt className="font-semibold">Source posted</dt><dd>{displayTime(lead.source_posted_at)}</dd></div>
                <div><dt className="font-semibold">Owner last confirmed</dt><dd>{displayTime(lead.owner_confirmed_at)}</dd></div>
                <div><dt className="font-semibold">Available from</dt><dd>{displayDate(lead.available_from)}</dd></div>
                {lead.owner_contact && <div><dt className="font-semibold">Owner contact (private)</dt><dd>{lead.owner_contact}</dd></div>}
              </dl>
              <div className="flex flex-wrap items-end gap-3">
                <LeadForm><input type="hidden" name="action" value="status"/><input type="hidden" name="id" value={lead.id}/>
                  <div className="flex flex-wrap items-end gap-2">
                    <label className="text-sm">Status<select name="status" defaultValue={lead.status} className={input}>{leadStatuses.map(status=><option key={status} value={status}>{labels[status]}</option>)}</select></label>
                    <button className={button}>Save status</button>

                  </div>
                </LeadForm>
                <LeadForm><input type="hidden" name="action" value="status"/><input type="hidden" name="id" value={lead.id}/><input type="hidden" name="status" value="confirmed"/><button className={button}>Owner confirmed now</button></LeadForm>
                <LeadForm askBefore="Permanently remove this lead and its private contact details?"><input type="hidden" name="action" value="remove"/><input type="hidden" name="id" value={lead.id}/><button className={button}>Remove</button></LeadForm>
              </div>
            </li>)}
          </ul>
        </section>
      </>}
    </div>
  </main>;
}
