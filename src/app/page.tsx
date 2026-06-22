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
    <>
      <Navbar />
      <main>

        {/* ── 1. HERO ─────────────────────────────────────────────── */}
        <section className="bg-white border-b border-slate-100 py-20 sm:py-28">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-sm font-medium text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
              Every property personally verified
            </div>

            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Find Verified Rental Properties{" "}
              <span className="text-blue-700">Without Paying Brokerage</span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-500 leading-relaxed">
              Every property on Renters Club is personally visited by our team.
              We take our own photos, verify rent and property details, and
              coordinate visits directly with owners. You pay zero brokerage.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/properties" className="btn-primary text-base px-7 py-3">
                Browse Properties
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="#property-code"
                className="btn-secondary text-base px-7 py-3"
              >
                Enter Property Code
              </Link>
            </div>

            {totalCount !== null && totalCount > 0 && (
              <p className="mt-8 text-sm text-slate-400">
                {totalCount} verified {totalCount === 1 ? "property" : "properties"} available now in Sushant Lok Phase 1, Gurgaon
              </p>
            )}
          </div>
        </section>

        {/* ── 2. PROPERTY CODE SEARCH ─────────────────────────────── */}
        <section id="property-code" className="bg-blue-700 py-14">
          <div className="mx-auto max-w-xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 mb-2">
              <div className="h-2 w-2 rounded-full bg-blue-300 animate-pulse" />
              <p className="text-blue-200 text-sm font-medium tracking-wide uppercase">
                Seen a Renters Club board outside a property?
              </p>
            </div>
            <h2 className="text-2xl font-bold text-white mb-6">
              Enter the Property Code
            </h2>
            <PropertyCodeSearch />
            <p className="mt-4 text-xs text-blue-300">
              The property code is written on the Renters Club board outside the property (e.g. 101, 102, 103)
            </p>
          </div>
        </section>

        {/* ── 3. TRUST CARDS ──────────────────────────────────────── */}
        <section className="bg-white py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Why renters trust us
              </h2>
            </div>
            <div className="grid gap-6 sm:grid-cols-3">
              {[
                {
                  icon: ClipboardList,
                  color: "bg-blue-50 text-blue-700",
                  title: "Personally Verified",
                  body: "Every property is physically visited by our team before listing. We verify rent, deposit, furnishing, and condition — ourselves.",
                },
                {
                  icon: Banknote,
                  color: "bg-emerald-50 text-emerald-700",
                  title: "Zero Brokerage",
                  body: "We charge no brokerage from renters. Ever. All costs — rent, deposit, maintenance — are shown upfront on the listing.",
                },
                {
                  icon: CalendarCheck,
                  color: "bg-amber-50 text-amber-700",
                  title: "Pay ₹200 After Visit",
                  body: "A ₹200 visit coordination fee is charged only after your visit is completed. If the property differs from the listing, we refund it.",
                },
              ].map((card) => (
                <div key={card.title} className="rounded-2xl border border-slate-100 p-6">
                  <div className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}>
                    <card.icon className="h-5 w-5" />
                  </div>
                  <h3 className="mb-2 font-semibold text-slate-900">{card.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{card.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── 4. HOW IT WORKS ─────────────────────────────────────── */}
        <section className="bg-slate-50 py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                How it works
              </h2>
              <p className="mt-3 text-slate-500">From discovery to move-in, in four steps.</p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  step: "1",
                  title: "Find a Property",
                  body: "Browse listings or scan the QR code on a Renters Club board and enter the property code.",
                },
                {
                  step: "2",
                  title: "Request a Visit",
                  body: "Tap the WhatsApp button. We coordinate a visit time directly with the owner.",
                },
                {
                  step: "3",
                  title: "Visit the Property",
                  body: "Visit at the scheduled time. Our team ensures the property matches the listing.",
                },
                {
                  step: "4",
                  title: "Pay ₹200 After",
                  body: "Pay a ₹200 visit coordination fee only after your visit is done. No advance payment.",
                },
              ].map((item) => (
                <div key={item.step} className="relative">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-700 text-sm font-bold text-white mb-4">
                    {item.step}
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-1.5">{item.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── 5. VERIFICATION GUARANTEE ───────────────────────────── */}
        <section className="bg-white py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 sm:p-10">
              <div className="flex flex-col sm:flex-row gap-6 items-start">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-600">
                  <Star className="h-7 w-7 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-emerald-900 sm:text-2xl">
                    Our Verification Guarantee
                  </h2>
                  <p className="mt-3 text-emerald-800 leading-relaxed">
                    Every property listed on Renters Club has been physically visited
                    by our team. We verify the rent, deposit, furnishing status,
                    available amenities, and overall condition before publishing.
                  </p>
                  <div className="mt-5 grid gap-2 sm:grid-cols-2">
                    {[
                      "Photos taken by our team — not the owner",
                      "Rent and deposit verified with the owner",
                      "Furnishing and amenities checked in person",
                      "Availability confirmed before listing",
                      "₹200 refunded if property differs from listing",
                      "Exact address shared only after visit is arranged",
                    ].map((point) => (
                      <div key={point} className="flex items-start gap-2 text-sm text-emerald-800">
                        <CheckCircle className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" />
                        {point}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── 6. AREAS WE SERVE ───────────────────────────────────── */}
        <section className="bg-slate-50 py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-slate-900">
                Areas We Serve
              </h2>
              <p className="mt-2 text-slate-500 text-sm">
                Currently active in Sushant Lok Phase 1, Gurgaon
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {AREAS.map((area) => (
                <Link
                  key={area}
                  href={`/properties?search=${encodeURIComponent(area)}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm text-slate-700 hover:border-blue-300 hover:text-blue-700 transition-colors"
                >
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  Sushant Lok — {area}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ── 7. FEATURED PROPERTIES ──────────────────────────────── */}
        {listings.length > 0 && (
          <section className="bg-white py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex items-end justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    Available Now
                  </h2>
                  <p className="mt-1 text-slate-500 text-sm">
                    Verified listings in Sushant Lok Phase 1 — ready to visit
                  </p>
                </div>
                <Link
                  href="/properties"
                  className="text-sm font-medium text-blue-700 hover:underline flex items-center gap-1"
                >
                  View all <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {listings.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
              <div className="mt-8 text-center">
                <Link href="/properties" className="btn-secondary">
                  See all properties
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* ── CTA BANNER ──────────────────────────────────────────── */}
        <section className="bg-slate-900 py-14">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Ready to find a verified home?
            </h2>
            <p className="mt-3 text-slate-400 max-w-lg mx-auto">
              No brokerage. No hidden fees. Every listing is personally verified
              before it goes live.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/properties"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-3 text-sm font-semibold text-slate-900 shadow-sm hover:bg-slate-100 transition-colors"
              >
                Browse Properties
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="#property-code"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-600 bg-transparent px-7 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
              >
                Enter Property Code
              </Link>
            </div>
          </div>
        </section>

      </main>
      <Footer />
    </>
  );
}
