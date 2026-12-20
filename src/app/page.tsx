import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Building2, CalendarDays, DoorOpen, KeyRound, MapPin, MessageCircle, ReceiptText, ScanLine } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { whatsappLink } from "@/lib/contact";
import { listingsEnabled } from "@/lib/listings";
import { listFreshListings } from "@/lib/fresh-inventory";
import { coverForProperty } from "@/lib/cover-store";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PropertyCard from "@/components/PropertyCard";
import PropertyCodeSearch from "@/components/PropertyCodeSearch";
import type { Property } from "@/lib/types";

export const dynamic = "force-dynamic";

const categories = [
  { type: "1RK", description: "Compact studios" },
  { type: "1BHK", description: "Room of your own" },
  { type: "2BHK", description: "Space to share" },
];

export default async function HomePage() {
  const fresh = await listFreshListings();
  const showPropertyCodes = listingsEnabled || fresh.length > 0;
  let listings: Property[] = fresh.slice(0,6);
  let feedUnavailable = false;
  if (listingsEnabled) try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("properties")
      .select("*").eq("is_rented", false).eq("availability", "Available")
      .order("created_at", { ascending: false }).limit(6);
    feedUnavailable = Boolean(error);
    if (!error) listings = [...fresh, ...((data as Property[]) ?? [])].slice(0,6);
  } catch {
    feedUnavailable = true;
  }
  const cards = await Promise.all(listings.map(async property => ({property, cover:await coverForProperty(property)})));
  const renterChat = whatsappLink("Hi Renters Club! I’m looking for a flat in Sushant Lok Phase 1. Can you help?");
  const ownerChat = whatsappLink("Hi Renters Club! I have a flat to rent out in Sushant Lok Phase 1. Can we discuss listing it?");

  return (
    <>
      <Navbar />
      <main className="bg-[#f8f5ed] text-[#163b30]">
        <section className="mx-auto grid max-w-[85rem] gap-9 px-5 pb-8 pt-9 sm:px-8 sm:pt-14 lg:grid-cols-[1fr_1.04fr] lg:items-center lg:gap-12 lg:px-12 lg:pb-12">
          <div>
            <p className="rc-kicker mb-5 flex items-center gap-2"><MapPin className="h-4 w-4" aria-hidden="true" /> Sushant Lok Phase 1 · Gurgaon</p>
            <h1 className="rc-display max-w-[8.7em] text-[clamp(3.1rem,6.1vw,6.3rem)] leading-[.94] tracking-[-.065em]">
              Find a flat that <em className="text-[#557053]">feels like home.</em>
            </h1>
            <p className="mt-6 max-w-md text-[1.04rem] leading-relaxed text-[#47594d] sm:text-lg">
              Explore rentals in Sushant Lok 1, arrange a free viewing, and know what you’ll pay before you move.
            </p>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-3">
              <Link href="/properties" className="btn-primary min-h-12 rounded-full px-6">Browse rentals <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              {showPropertyCodes && <Link href="#property-code" className="inline-flex min-h-12 items-center gap-2 text-sm font-semibold underline decoration-[#a2ac93] underline-offset-4 hover:decoration-current"><ScanLine className="h-4 w-4" aria-hidden="true" /> Enter property code</Link>}
            </div>
          </div>
          <figure className="relative isolate m-0 min-h-[17rem] overflow-hidden rounded-[1.65rem] bg-[#d8bc94] sm:rounded-[2rem] lg:min-h-[31rem]">
            <Image src="/sushant-lok.svg" alt="" fill priority sizes="(max-width: 1023px) 100vw, 54vw" className="object-cover object-[center_61%]" />
            <figcaption className="absolute bottom-4 left-4 right-4 flex max-w-fit items-center gap-2 rounded-full bg-[#f8f5ed] px-4 py-2 text-xs font-medium sm:bottom-6 sm:left-6"><Building2 className="h-4 w-4" aria-hidden="true" /> Neighbourhood illustration</figcaption>
          </figure>
        </section>

        <div className="mx-auto max-w-[85rem] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-px overflow-hidden rounded-2xl border border-[#deddd0] bg-[#deddd0] sm:grid-cols-3">
            {[
              [MapPin, "One neighbourhood", "Focused on Sushant Lok Phase 1"],
              [CalendarDays, "Free property visits", "No viewing or booking fee"],
              [ReceiptText, "15 days’ rent brokerage", "Pay only when you close"],
            ].map(([Icon, title, copy]) => {
              const FeatureIcon = Icon as typeof MapPin;
              return <div className="flex items-start gap-3 bg-[#f4f1e6] px-5 py-4 sm:py-5" key={String(title)}><FeatureIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#527052]" aria-hidden="true" /><div><p className="text-sm font-semibold">{String(title)}</p><p className="mt-0.5 text-xs leading-relaxed text-[#546255]">{String(copy)}</p></div></div>;
            })}
          </div>
        </div>

        <section className="mx-auto max-w-[85rem] px-5 py-14 sm:px-8 lg:px-12 lg:py-20" aria-labelledby="rentals-heading">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div><p className="rc-kicker mb-2">Find your fit</p><h2 id="rentals-heading" className="rc-display text-4xl tracking-[-.045em] sm:text-5xl">Homes to explore</h2></div>
            <Link className="inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4" href="/properties">See all rentals <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
          <div className="mb-7 grid grid-cols-3 gap-2 sm:gap-4">
            {categories.map(({type, description}) => <Link key={type} href={`/properties?type=${type}`} className="rounded-xl border border-[#d8d9c8] bg-white/60 px-3 py-3 transition hover:border-[#73866a] hover:bg-white sm:px-5"><span className="flex items-center justify-between gap-1 text-sm font-bold sm:text-base">{type}<ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></span><span className="mt-1 hidden text-sm text-[#546255] sm:block">{description}</span></Link>)}
          </div>
          {listings.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{cards.map(({property,cover}) => <PropertyCard key={property.id} property={property} cover={cover} />)}</div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#deddd0] bg-white/70 p-5 sm:p-7">
              <div><p className="font-semibold">{!listingsEnabled ? "Fresh listings are coming soon." : feedUnavailable ? "Listings are temporarily unavailable online." : "No available homes are listed right now."}</p><p className="mt-1 text-sm text-[#546255]">Tell us your budget and move-in date, and ask what’s available.</p></div>
              <a href={renterChat} target="_blank" rel="noopener noreferrer" className="btn-secondary min-h-11 rounded-full"><MessageCircle className="h-4 w-4" aria-hidden="true" /> Ask on WhatsApp</a>
            </div>
          )}
        </section>

        <section className="mx-auto grid max-w-[85rem] gap-4 px-5 pb-14 sm:px-8 md:grid-cols-2 lg:px-12 lg:pb-20" aria-label="Property lookup and owner enquiries">
          <div id="property-code" className="scroll-mt-24 rounded-[1.65rem] border border-[#deddd0] bg-white px-5 py-7 sm:p-9">
            {showPropertyCodes ? <KeyRound className="mb-4 h-6 w-6 text-[#557053]" aria-hidden="true" /> : <MessageCircle className="mb-4 h-6 w-6 text-[#557053]" aria-hidden="true" />}
            <h2 className="rc-display text-3xl tracking-[-.04em] sm:text-4xl">{showPropertyCodes ? "Seen one of our boards?" : "Looking for a flat?"}</h2>
            <p className="mb-5 mt-2 max-w-sm text-sm leading-relaxed text-[#546255]">{showPropertyCodes ? "Enter the code printed on it to open that property’s listing." : "Send us your preferred flat size, budget and move-in date."}</p>
            {showPropertyCodes ? <PropertyCodeSearch /> : <a className="btn-primary min-h-11 rounded-full" href={renterChat} target="_blank" rel="noopener noreferrer">Tell us what you need <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>}
          </div>
          <div id="list-your-flat" className="scroll-mt-24 rounded-[1.65rem] bg-[#183e33] px-5 py-7 text-[#faf6ea] sm:p-9">
            <DoorOpen className="mb-4 h-6 w-6 text-[#d6bb83]" aria-hidden="true" />
            <h2 className="rc-display text-3xl tracking-[-.04em] sm:text-4xl">Have a flat to rent out?</h2>
            <p className="mb-5 mt-2 max-w-md text-sm leading-relaxed text-[#e2e6d8]">Tell us about your property. We’ll discuss the listing, viewings and brokerage terms with you upfront.</p>
            <a className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#f4e7cb] px-5 text-sm font-semibold text-[#183e33] transition hover:bg-white" href={ownerChat} target="_blank" rel="noopener noreferrer">Talk to Renters Club <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
