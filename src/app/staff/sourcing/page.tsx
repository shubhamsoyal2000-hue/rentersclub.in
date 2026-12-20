import type {Metadata} from "next";
import {cookies} from "next/headers";
import {redirect} from "next/navigation";
import Link from "next/link";
import {rentersDB} from "@/lib/renters-db";
import {checkStaffSession, staffCookie, staffIsConfigured} from "@/lib/staff/session";
import {canPrepareOutreach, sourcingStatuses, sourcingPermissions, type SourcingContact} from "@/lib/staff/sourcing";
import LeadForm from "../leads/actions";
import IntakeForm from "./intake-form";

export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Private contact intake",robots:{index:false,follow:false}};
const input="mt-1 block w-full rounded-xl border border-[#bac2b5] bg-white p-2.5 text-base";
const button="min-h-11 rounded-xl border border-[#bac2b5] px-3 text-sm font-semibold";
const labels={new:"New",contacted:"Contacted",owner:"Owner",broker:"Broker",unavailable:"Unavailable","do not contact":"Do not contact"};
const permissionLabels={unknown:"Not obtained",granted:"Opted in",declined:"Do not contact"};
export default async function SourcingPage() {
  if (!staffIsConfigured() || !checkStaffSession((await cookies()).get(staffCookie)?.value)) redirect("/staff/leads");
  let contacts:SourcingContact[]=[];
  let ready=false;
  try {
    const result=await rentersDB()?.prepare("SELECT * FROM staff_sourcing_contacts ORDER BY updated_at DESC LIMIT 200").all<SourcingContact>();
    if(result){contacts=result.results;ready=true;}
  } catch { /* Avoid leaking private storage errors. */ }
  return <main className="min-h-screen bg-[#f8f5ed] px-4 py-7 text-[#183e33] sm:py-12">
    <div className="mx-auto max-w-3xl space-y-5">
      <Link href="/staff/leads" className="text-sm underline">Back to private lead inbox</Link>
      <h1 className="rc-display text-4xl">Contact intake</h1>
      <p className="text-sm">Save numbers from property boards before you know the rent or unit type. Contacts stay private; nothing here sends a message or publishes a listing.</p>
      {!ready?<p role="alert" className="rounded-xl border bg-white p-4">Contact intake storage is not ready. Apply migration 0003_sourcing_contacts.sql.</p>:<>
        <section className="rounded-2xl border bg-white p-4">
          <h2 className="mb-2 font-semibold">Add contacts</h2>
          <p className="mb-4 text-sm">Upload board photos to ChatGPT, verify the extracted numbers, then paste them here. Save only contacts relevant to the brokerage. A public number is not messaging consent.</p>
          <IntakeForm/>
        </section>
        <section aria-label="Contact queue" className="space-y-3">
          <h2 className="text-xl font-semibold">Contact queue</h2>
          <p className="text-sm">{contacts.length===200?"Showing the latest 200 contacts.":contacts.length+" contacts."} Verify identity and record permission before outreach; check property details before moving to the lead inbox.</p>
          {!contacts.length&&<p className="rounded-xl border bg-white p-4">No contacts yet.</p>}
          {contacts.map(c=><article key={c.phone} className="rounded-2xl border bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-semibold">+{c.phone.slice(0,2)} {c.phone.slice(2,7)} {c.phone.slice(7)}</h3>
              <span className="text-sm">{labels[c.status]} · {permissionLabels[c.permission]}</span>
            </div>
            <p className="my-2 break-words text-sm">{[c.source,c.area,c.source_reference].filter(Boolean).join(" · ")}</p>
            <p className="my-2 text-sm">{canPrepareOutreach(c)?"Opt-in recorded. Prepare outreach in ChatGPT and approve before sending.":"WhatsApp outreach not approved."}</p>
            <LeadForm route="/api/staff/sourcing">
              <input type="hidden" name="action" value="update"/><input type="hidden" name="phone" value={c.phone}/>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-sm">Status<select name="status" defaultValue={c.status} className={input}>{sourcingStatuses.map(s=><option key={s} value={s}>{labels[s]}</option>)}</select></label>
                <label className="text-sm">WhatsApp permission<select name="permission" defaultValue={c.permission} className={input}>{sourcingPermissions.map(p=><option key={p} value={p}>{permissionLabels[p]}</option>)}</select></label>
              </div>
              <label className="mt-3 block text-sm">Notes (required for opt-in: how and when consent was obtained)<textarea name="notes" rows={2} maxLength={500} defaultValue={c.notes} className={input}/></label>
              <button className={button+" mt-3"} type="submit">Save changes</button>
            </LeadForm>
            <div className="mt-3 flex justify-end">
              <LeadForm route="/api/staff/sourcing" askBefore="Permanently remove this private contact?">
                <input type="hidden" name="action" value="remove"/><input type="hidden" name="phone" value={c.phone}/>
                <button className="text-sm underline text-red-800" type="submit">Remove contact</button>
              </LeadForm>
            </div>
          </article>)}
        </section>
      </>}
    </div>
  </main>;
}
