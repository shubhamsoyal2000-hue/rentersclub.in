import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PropertyCard from "@/components/PropertyCard";
import PropertyFilters from "@/components/PropertyFilters";
import SearchBar from "@/components/SearchBar";
import { Property } from "@/lib/types";
import { SlidersHorizontal } from "lucide-react";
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
}

const PAGE_SIZE = 12;

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  const page = Number(params.page ?? 1);
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let properties: Property[] = [];
  let count: number | null = 0;

  try {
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

    const { data, count: c } = await query;
    properties = (data as Property[]) ?? [];
    count = c;
  } catch {
    // Supabase not configured yet
  }

  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50">
        {/* Header */}
        <div className="bg-white border-b border-slate-200">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <h1 className="text-2xl font-bold text-slate-900">
              Rental Properties
            </h1>
            <p className="mt-1 text-slate-500 text-sm">
              Sushant Lok Phase 1, Gurgaon &middot; 15 days’ rent brokerage on closure
            </p>
            <div className="mt-4 max-w-lg">
              <Suspense>
                <SearchBar />
              </Suspense>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row">
            {/* Filters sidebar */}
            <aside className="w-full lg:w-64 shrink-0">
              <Suspense>
                <PropertyFilters />
              </Suspense>
            </aside>

            {/* Results */}
            <div className="flex-1">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm text-slate-500">
                  {count ?? 0} propert{(count ?? 0) === 1 ? "y" : "ies"} found
                  {params.q && (
                    <span> for &ldquo;{params.q}&rdquo;</span>
                  )}
                </p>
              </div>

              {properties.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                  <SlidersHorizontal className="mx-auto mb-3 h-8 w-8 text-slate-300" />
                  <p className="font-medium text-slate-900">No properties found</p>
                  <p className="mt-1 text-sm text-slate-500">
                    Try adjusting your filters or search query.
                  </p>
                </div>
              ) : (
                <>
                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {properties.map((property) => (
                      <PropertyCard key={property.id} property={property} />
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="mt-8 flex items-center justify-center gap-2">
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
