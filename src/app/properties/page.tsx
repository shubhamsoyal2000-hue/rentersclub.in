import { searchEnquiry } from "@/lib/campaigns";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PropertyCard from "@/components/PropertyCard";
import PropertyFilters from "@/components/PropertyFilters";
import SearchBar from "@/components/SearchBar";
import { Property } from "@/lib/types";
import { SlidersHorizontal } from "lucide-react";
import { whatsappLink } from "@/lib/contact";
import { listingsEnabled } from "@/lib/listings";
import { listFreshListings } from "@/lib/fresh-inventory";
import { coverForProperty } from "@/lib/cover-store";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Properties",
  description:
    "Browse all rental properties in Sushant Lok Phase 1, Gurgaon. Success-based brokerage.",
};

interface SearchParams {
  q?: string;
  type?: string;
  furnishing?: string;
  min_rent?: string;
  max_rent?: string;
  page?: string;
  utm_source?: string;
}

const PAGE_SIZE = 12;

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const fresh = await listFreshListings();
  const showFilters = listingsEnabled || fresh.length > 0;

  const requestedPage = Number(params.page ?? 1);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 && requestedPage <= 10000 ? requestedPage : 1;
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let properties: Property[] = [];
  let count: number | null = 0;
  let feedUnavailable = false;

  if (!listingsEnabled && fresh.length > 0) {
    const text = typeof params.q === "string" ? params.q.trim().toLowerCase() : "";
    const selected = fresh.filter((p) =>
      (!text || [p.title, p.approximate_location, p.property_id].some((value) => value.toLowerCase().includes(text))) &&
      (!params.type || p.property_type === params.type) &&
      (!params.furnishing || p.furnishing_status === params.furnishing) &&
      (!params.min_rent || p.rent >= Number(params.min_rent)) &&
      (!params.max_rent || p.rent <= Number(params.max_rent))
    );
    count = selected.length;
    properties = selected.slice(from, to + 1);
  }
  if (listingsEnabled) try {
    const supabase = await createClient();

    let query = supabase
      .from("properties")
      .select("*", { count: "exact" })
      .order("is_rented", { ascending: true })
      .order("created_at", { ascending: false })
      .range(from, to);

    if (params.q) {
      query = query.or(
        `title.ilike.%${params.q}%,approximate_location.ilike.%${params.q}%,landmark.ilike.%${params.q}%,property_id.ilike.%${params.q}%`
      );
    }
    if (params.type) query = query.eq("property_type", params.type);
    if (params.furnishing) query = query.eq("furnishing_status", params.furnishing);
    if (params.min_rent) query = query.gte("rent", Number(params.min_rent));
    if (params.max_rent) query = query.lte("rent", Number(params.max_rent));

    const { data, count: c, error } = await query;
    feedUnavailable = Boolean(error);
    properties = (data as Property[]) ?? [];
    count = c;
  } catch {
    feedUnavailable = true;
  }

  const cards = await Promise.all(properties.map(async property => ({property, cover:await coverForProperty(property)})));
  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#f8f5ed]">
        {/* Header */}
        <div className="border-b border-[#e6e1d4] bg-[#f8f5ed]">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <p className="rc-kicker mb-2">Find your fit</p>
            <h1 className="rc-display text-4xl tracking-tight text-[#183e33] sm:text-5xl">
              Rental Properties
            </h1>
            <p className="mt-1 text-slate-500 text-sm">
              Sushant Lok Phase 1, Gurgaon &middot; 15 days’ rent brokerage on closure
            </p>
            {showFilters && <div className="mt-4 max-w-lg">
              <Suspense>
                <SearchBar />
              </Suspense>
            </div>}
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row">
            {/* Filters sidebar */}
            {showFilters && <aside className="w-full lg:w-64 shrink-0">
              <Suspense>
                <PropertyFilters />
              </Suspense>
            </aside>}

            {/* Results */}
            <div className="min-w-0 flex-1">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm text-slate-500">
                  {!showFilters ? "New inventory" : feedUnavailable ? "Availability not loaded" : `${count ?? 0} propert${(count ?? 0) === 1 ? "y" : "ies"} found`}
                  {params.q && (
                    <span> for &ldquo;{params.q}&rdquo;</span>
                  )}
                </p>
              </div>

              {properties.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                  <SlidersHorizontal className="mx-auto mb-3 h-8 w-8 text-slate-300" />
                  <p className="font-medium text-slate-900">{!showFilters ? "Fresh listings are coming soon" : feedUnavailable ? "Listings are temporarily unavailable online" : "No properties found"}</p>
                  <p className="mt-1 text-sm text-slate-500">
                    {!showFilters ? "Tell us what you’re looking for on WhatsApp." : feedUnavailable ? "Ask us directly about available flats." : "Try adjusting your filters or ask us what’s available."}
                  </p>
                  <a className="btn-secondary mt-4 rounded-full" href={whatsappLink(searchEnquiry({ ...params }))} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
                </div>
              ) : (
                <>
                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {cards.map(({property,cover}) => (
                      <PropertyCard key={property.id} property={property} cover={cover} />
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                        (p) => {
                          const newParams = new URLSearchParams();
                          Object.entries(params).forEach(([k, v]) => {
                            if (v) newParams.set(k, v);
                          });
                          newParams.set("page", String(p));
                          return (
                            <a
                              key={p}
                              href={`/properties?${newParams.toString()}`}
                              className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                                p === page
                                  ? "bg-emerald-900 text-white"
                                  : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                              }`}
                            >
                              {p}
                            </a>
                          );
                        }
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
