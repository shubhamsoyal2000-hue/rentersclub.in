import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PropertyCard from "@/components/PropertyCard";
import { Property } from "@/lib/types";
import { ArrowRight, Shield, Eye, Heart, MapPin } from "lucide-react";

export const revalidate = 60;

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
    // Supabase not configured yet — render page with empty data
  }

  return (
    <>
      <Navbar />
      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 py-24 text-white">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(circle at 25% 50%, #3b82f6 0%, transparent 50%), radial-gradient(circle at 75% 20%, #1d4ed8 0%, transparent 50%)" }} />
          </div>
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-4 py-1.5 text-sm text-blue-300">
              <MapPin className="h-4 w-4" />
              Sushant Lok Phase 1, Gurgaon
            </div>
            <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Find your next home{" "}
              <span className="text-blue-400">without paying brokerage.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg text-slate-300">
              Verified rental listings in Sushant Lok Phase 1. No middlemen.
              No hidden fees. Just honest rentals.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row items-center justify-center">
              <Link href="/properties" className="btn-primary text-base px-7 py-3">
                Browse Properties
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Stats */}
            <div className="mt-16 grid grid-cols-3 gap-4 max-w-lg mx-auto">
              {[
                { label: "Active Listings", value: totalCount ?? 0 },
                { label: "Zero Brokerage", value: "₹0" },
                { label: "Verified Properties", value: "100%" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl border border-white/10 bg-white/5 p-4">
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Properties */}
        {listings.length > 0 && (
          <section className="py-16 bg-slate-50">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex items-end justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    Available Now
                  </h2>
                  <p className="mt-1 text-slate-500 text-sm">
                    Latest verified listings in Sushant Lok Phase 1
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

        {/* Why Renters Club */}
        <section className="py-16 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Why Renters Club?
              </h2>
              <p className="mt-3 text-slate-500 max-w-xl mx-auto">
                We built this platform on three simple values.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-3">
              {[
                {
                  icon: Heart,
                  title: "Honesty",
                  description:
                    "Every listing is accurate. What you see is what you get — no surprises when you visit.",
                  color: "text-rose-500 bg-rose-50",
                },
                {
                  icon: Shield,
                  title: "Trust",
                  description:
                    "Properties are personally verified. We only list what we stand behind.",
                  color: "text-blue-600 bg-blue-50",
                },
                {
                  icon: Eye,
                  title: "Transparency",
                  description:
                    "Rent, deposit, maintenance — all costs shown upfront. Zero brokerage, ever.",
                  color: "text-emerald-600 bg-emerald-50",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
                >
                  <div
                    className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}
                  >
                    <item.icon className="h-5 w-5" />
                  </div>
                  <h3 className="mb-2 font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="py-16 bg-slate-50">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                How It Works
              </h2>
            </div>
            <div className="grid gap-8 sm:grid-cols-3 max-w-3xl mx-auto">
              {[
                {
                  step: "1",
                  title: "Browse listings",
                  description: "Filter by type, budget, and furnishing to find your match.",
                },
                {
                  step: "2",
                  title: "Schedule a visit",
                  description: "Tap the WhatsApp button and we'll arrange a viewing.",
                },
                {
                  step: "3",
                  title: "Move in. No fees.",
                  description: "Pay only rent and deposit. We charge zero brokerage.",
                },
              ].map((item) => (
                <div key={item.step} className="text-center">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-700 text-lg font-bold text-white">
                    {item.step}
                  </div>
                  <h3 className="mb-1 font-semibold text-slate-900">{item.title}</h3>
                  <p className="text-sm text-slate-500">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section className="bg-blue-700 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Ready to find your next home?
            </h2>
            <p className="mt-3 text-blue-200">
              Browse all verified properties in Sushant Lok Phase 1, Gurgaon.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/properties"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-3 text-sm font-semibold text-blue-700 shadow-sm hover:bg-blue-50 transition-colors"
              >
                View All Properties
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
