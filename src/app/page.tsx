import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PropertyCard from "@/components/PropertyCard";
import PropertyCodeSearch from "@/components/PropertyCodeSearch";
import { Property } from "@/lib/types";
import {
  ArrowRight,
  CheckCircle,
  ShieldCheck,
  Banknote,
  CalendarCheck,
  MapPin,
  ClipboardList,
  Star,
} from "lucide-react";

export const revalidate = 60;

const AREAS = [
  "Block A", "Block B", "Block C", "Block D",
  "Block E", "Block F", "Block G", "Block H",
  "Block J", "Block K", "Block L", "Main Market",
  "Near HUDA City Centre",
];

export default async function HomePage() {
  let listings: Property[] = [];
  let totalCount: number | null = 0;

  try {
    const supabase = await createClient();

    const { data: properties } = await supabase
      .from("properties")
      .select("*")
      .eq("is_rented", false)
      .eq("availability", "Available")
      .order("created_at", { ascending: false })
      .limit(6);

    const { count } = await supabase
      .from("properties")
      .select("*", { count: "exact", head: true })
      .eq("is_rented", false);

    listings = (properties as Property[]) ?? [];
    totalCount = count;
  } catch {
    // Supabase not configured — render with empty data
  }

  return (
    <><Navbar /><main className="bg-[#f7f5ef]">
      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-16 lg:grid-cols-2 lg:items-center lg:py-24">
        <div><p className="mb-6 text-xs font-semibold uppercase tracking-[0.24em] text-emerald-800">Gurgaon · Sushant Lok Phase 1</p>
        <h1 className="font-serif text-5xl leading-[1.04] tracking-tight text-[#173c32] sm:text-7xl">A better way<br/>to find <em>home.</em></h1>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-600">Local rental specialists. Discover flats, arrange visits and get help closing your next rental — with clear pricing from the start.</p>
        <div className="mt-8 flex flex-wrap gap-3"><Link href="/properties" className="btn-primary">Explore homes <ArrowRight className="h-4 w-4"/></Link><Link href="#property-code" className="btn-secondary">Enter property code</Link></div>
        <p className="mt-6 text-sm text-emerald-900">15 days’ rent brokerage · Pay only on successful closure</p></div>
        <div className="relative overflow-hidden rounded-[2rem] bg-[#173c32] p-8 text-white sm:p-12">
          {listings[0]?.photos?.[0] && <div className="mb-8 aspect-[16/10] rounded-2xl bg-cover bg-center" style={{backgroundImage: `url("${listings[0].photos[0]}")`}}/>}
          <p className="text-xs uppercase tracking-[0.2em] text-emerald-200">Find your space</p><h2 className="mt-4 font-serif text-3xl">What feels like home?</h2>
          <div className="mt-6 grid grid-cols-2 gap-3">{["1RK","1BHK","2BHK","3BHK"].map(type=><Link key={type} href={`/properties?type=${type}`} className="rounded-xl border border-white/25 p-4 hover:bg-white/10">{type} <span className="float-right">↗</span></Link>)}</div>
        </div>
      </section>
      <section className="border-y border-[#deded2] bg-white"><div className="mx-auto grid max-w-7xl gap-6 px-6 py-8 sm:grid-cols-3">{[["Local expertise","Focused on Sushant Lok Phase 1"],["Free visits","No advance visit fee"],["Success-based pricing","Half a month’s rent on closure"]].map(([a,b])=><div key={a}><h2 className="font-semibold text-[#173c32]">{a}</h2><p className="mt-1 text-sm text-slate-500">{b}</p></div>)}</div></section>
      <section className="mx-auto max-w-7xl px-6 py-16"><div className="mb-8 flex items-end justify-between gap-4"><div><p className="text-xs uppercase tracking-widest text-emerald-800">The collection</p><h2 className="mt-2 font-serif text-4xl text-[#173c32]">Homes to explore</h2></div><Link href="/properties" className="text-sm font-semibold text-emerald-800">View all →</Link></div>{listings.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{listings.map(property=><PropertyCard key={property.id} property={property}/>)}</div>:<p className="rounded-2xl border border-slate-200 bg-white p-8 text-slate-600">New listings will appear here as they become available.</p>}</section>
      <section className="mx-auto grid max-w-7xl gap-8 px-6 pb-16 md:grid-cols-2"><div id="property-code" className="rounded-3xl bg-white p-8"><h2 className="font-serif text-3xl text-[#173c32]">Seen our board?</h2><p className="my-4 text-slate-600">Enter the property code to find its listing.</p><PropertyCodeSearch/></div><div className="rounded-3xl bg-[#e7ebdf] p-8"><h2 className="font-serif text-3xl text-[#173c32]">Explore the neighbourhood</h2><div className="mt-5 flex flex-wrap gap-2">{AREAS.map(area=><Link key={area} href={`/properties?q=${encodeURIComponent(area)}`} className="rounded-full border border-emerald-900/20 px-3 py-2 text-sm text-emerald-900">{area}</Link>)}</div></div></section>
    </main><Footer /></>
  );
}
