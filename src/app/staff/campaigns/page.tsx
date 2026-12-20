import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { checkStaffSession, staffCookie, staffIsConfigured } from "@/lib/staff/session";
import { listFreshListings } from "@/lib/fresh-inventory";
import { campaignPost, channels } from "@/lib/campaigns";

export const dynamic = "force-dynamic";
export const metadata = { title: "Listing campaigns", robots: { index: false, follow: false } };

export default async function Campaigns() {
  if (!staffIsConfigured() || !checkStaffSession((await cookies()).get(staffCookie)?.value)) {
    redirect("/staff/leads");
  }
  const homes = (await listFreshListings()).filter(p => !p.is_rented && p.availability === "Available");
  return <main className="min-h-screen bg-[#f8f5ed] px-4 py-8 text-[#183e33]">
    <div className="mx-auto max-w-2xl space-y-5">
      <Link className="underline" href="/staff/leads">Lead inbox</Link>
      <h1 className="rc-display text-4xl">Listing campaigns</h1>
      <p>Confirm availability, price and permission to share before posting. For Instagram Stories, move the URL into a link sticker.</p>
      {!homes.length && <p>No available listings loaded. Check inventory before posting.</p>}
      {homes.map(p => <section key={p.id} className="rounded-2xl border bg-white p-5">
        <h2 className="text-xl font-semibold">{p.title}</h2>
        <Link className="underline" href={"/properties/" + p.id}>Check listing {p.property_id}</Link>
        {channels.map(source => <details key={source} className="mt-3 border-t pt-3">
          <summary className="cursor-pointer font-semibold">{{facebook:"Facebook groups", whatsapp:"WhatsApp Status", instagram:"Instagram Stories", referral:"Referrals"}[source]}</summary>
          <textarea readOnly aria-label={source + " post for " + p.property_id} rows={8}
            className="mt-2 w-full rounded-xl border p-3 text-base" value={campaignPost(p, source)} />
        </details>)}
      </section>)}
    </div>
  </main>;
}
