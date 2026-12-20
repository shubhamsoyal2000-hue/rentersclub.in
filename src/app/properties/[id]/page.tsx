import { campaignTag } from "@/lib/campaigns";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PhotoGallery from "@/components/PhotoGallery";
import WhatsAppButton from "@/components/WhatsAppButton";
import SaveButton from "@/components/SaveButton";
import { Property } from "@/lib/types";
import {
  MapPin,
  IndianRupee,
  CheckCircle,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import type { Metadata } from "next";

import { businessNumber } from "@/lib/contact";
import { listingsEnabled } from "@/lib/listings";
import { getFreshListing, isFreshId } from "@/lib/fresh-inventory";

async function getProperty(id: string): Promise<Property | null> {
  if (isFreshId(id)) return getFreshListing(id);
  if (!listingsEnabled) return null;
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("properties")
      .select("*")
      .eq("id", id)
      .single();
    return data as Property | null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  if (!listingsEnabled && !isFreshId(id)) return { title: "Fresh rentals coming soon" };
  const property = await getProperty(id);
  if (!property) return { title: "Property Not Found" };

  return {
    title: `${property.title} — ${property.property_type} in ${property.approximate_location}`,
    description: `${property.property_type} for rent at ₹${property.rent.toLocaleString("en-IN")}/mo. ${property.furnishing_status}. ${property.approximate_location}. Brokerage payable on successful closure.`,
    openGraph: {
      title: property.title,
      description: `₹${property.rent.toLocaleString("en-IN")}/mo · ${property.furnishing_status} · ${property.approximate_location}`,
      images: property.photos?.[0] ? [{ url: property.photos[0] }] : [],
    },
  };
}

export default async function PropertyDetailPage({
  params, searchParams,
}: {
  searchParams: Promise<{ utm_source?: string | string[] }>;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!listingsEnabled && !isFreshId(id)) redirect("/properties");
  const property = await getProperty(id);

  if (!property) notFound();

  const photos = property.photos ?? [];
  const rent = property.rent.toLocaleString("en-IN");
  const deposit = property.deposit.toLocaleString("en-IN");
  const brokerage = (property.rent / 2).toLocaleString("en-IN");
  const tag = campaignTag((await searchParams).utm_source);
  const canEnquire = !property.is_rented;

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto w-full max-w-5xl px-4 pb-8 pt-4 sm:px-6 sm:pt-8 lg:px-8">
          <Link
            href="/properties"
            className="mb-3 inline-flex min-h-11 items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to listings
          </Link>

          <header className="mb-4 min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className={property.is_rented ? "rounded-full bg-slate-100 px-3 py-1 text-slate-700" : "rounded-full bg-emerald-100 px-3 py-1 text-emerald-900"}>{property.is_rented ? "Currently rented" : property.availability}</span>
              <span className="break-all text-slate-500">{property.property_id}</span>
            </div>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <h1 className="break-words text-2xl font-bold leading-tight text-slate-900 sm:text-3xl">{property.title}</h1>
                <p className="mt-1.5 flex items-start gap-1.5 break-words text-sm text-slate-600"><MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-900" /><span className="min-w-0">{property.approximate_location}</span></p>
                <p className="mt-1.5 text-sm text-slate-600">{property.property_type === "1RK" ? "1RK studio" : property.property_type} · {property.furnishing_status}</p>
              </div>
              <p className="shrink-0 text-xl font-bold text-emerald-950">₹{rent}<span className="ml-1 text-sm font-medium text-slate-600">/ month</span></p>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-slate-100 pt-3 text-sm lg:hidden">
              <span><strong>₹{deposit}</strong> deposit</span>
              <span><strong>₹{brokerage}</strong> brokerage on closure</span>
            </div>
          </header>
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-3">
            {/* ── LEFT COLUMN ──────────────────────────────────────── */}
            <div className="min-w-0 space-y-5 lg:col-span-2">

              {/* Photo gallery */}
              <PhotoGallery photos={photos} title={property.title} />

              {/* Property details */}
              <div className="card p-5">
                <h2 className="mb-4 font-semibold text-slate-900">
                  Property Details
                </h2>
                <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {[
                    { label: "Property Type", value: property.property_type },
                    {
                      label: "Bedrooms",
                      value: property.property_type === "1RK" ? "Studio layout" : `${property.bedrooms} Bedroom${property.bedrooms !== 1 ? "s" : ""}`,
                    },
                    {
                      label: "Bathrooms",
                      value: `${property.bathrooms} Bathroom${property.bathrooms !== 1 ? "s" : ""}`,
                    },
                    { label: "Furnishing", value: property.furnishing_status },
                    {
                      label: "Status",
                      value: property.is_rented ? "Rented" : property.availability,
                    },
                    ...(property.rental_terms ? [
                      { label: "Floor & access", value: property.rental_terms.floor },
                      { label: "Balcony", value: property.rental_terms.balcony },
                      { label: "Parking", value: property.rental_terms.parking },
                      { label: "Lock-in", value: property.rental_terms.lock_in },
                      { label: "Managed by", value: property.rental_terms.management },
                    ].filter(detail => Boolean(detail.value)) : []),
                    ...(property.landmark
                      ? [{ label: "Landmark", value: `Near ${property.landmark}` }]
                      : []),
                  ].map((d) => (
                    <div key={d.label}>
                      <dt className="text-xs text-slate-500">{d.label}</dt>
                      <dd className="mt-0.5 break-words text-sm font-medium text-slate-900">
                        {d.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Amenities */}
              {Boolean(property.amenities?.length) && (
                <div className="card p-5">
                  <h2 className="mb-4 font-semibold text-slate-900">Amenities</h2>
                  <div className="flex flex-wrap gap-2">
                    {(property.amenities ?? []).map((amenity) => (
                      <span
                        key={amenity}
                        className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
                      >
                        <CheckCircle className="h-3 w-3 text-emerald-500" />
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Location */}
              <div className="card p-5">
                <h2 className="mb-3 font-semibold text-slate-900">Location</h2>
                <div className="flex items-start gap-2 text-sm text-slate-600">
                  <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-emerald-900" />
                  <div>
                    <p className="font-medium text-slate-900">
                      {property.approximate_location}
                    </p>
                    {property.landmark && (
                      <p className="text-slate-500 mt-0.5">
                        Near {property.landmark}
                      </p>
                    )}
                    <p className="mt-3 flex items-start gap-1.5 text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      Approximate location shown for privacy. Exact address shared after a visit is arranged.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* ── RIGHT COLUMN ─────────────────────────────────────── */}
            <div className="min-w-0 space-y-4">

              {/* Pricing */}
              <div className="card p-5">
                <h2 className="mb-3 text-sm font-semibold text-slate-700">
                  Pricing
                </h2>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500">Monthly Rent</span>
                    <span className="flex items-center font-bold text-lg text-slate-900">
                      <IndianRupee className="h-4 w-4" />
                      {property.rent.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-sm text-slate-500">Security Deposit</span>
                    <span className="text-sm font-semibold text-slate-900">
                      ₹{property.deposit.toLocaleString("en-IN")}
                    </span>
                  </div>
                  {property.rental_terms?.electricity && (
                    <div className="flex items-start justify-between gap-3 border-t border-slate-100 pt-3">
                      <span className="text-sm text-slate-500">Electricity</span>
                      <span className="text-right text-sm font-semibold text-slate-900">{property.rental_terms.electricity}</span>
                    </div>
                  )}
                  {property.maintenance > 0 && (
                    <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                      <span className="text-sm text-slate-500">Maintenance</span>
                      <span className="text-sm font-semibold text-slate-900">
                        ₹{property.maintenance.toLocaleString("en-IN")}/mo
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-sm text-slate-500">Brokerage on closure</span>
                    <span className="text-sm font-bold text-emerald-600">₹{(property.rent / 2).toLocaleString("en-IN")}</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              {!property.is_rented && (
                <div className="space-y-3">
                  <div className="hidden lg:block"><WhatsAppButton
                    propertyId={property.property_id}
                    propertyTitle={property.title}
                    phoneNumber={businessNumber} campaign={tag}
                  /></div>
                  <SaveButton propertyId={property.id} />
                </div>
              )}

              {/* ₹200 Notice */}
              {!property.is_rented && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <p className="text-xs font-semibold text-amber-800 mb-1">
                    Success-based brokerage
                  </p>
                  <p className="text-xs text-amber-700 leading-relaxed">
                    Visits are free. Brokerage of 15 days’ rent is payable only on successful rental closure.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <div className={canEnquire ? "pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] lg:pb-0" : undefined}><Footer /></div>
      {canEnquire && (
        <aside aria-label="Book a property visit" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white px-4 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom,0px))] shadow-[0_-4px_16px_rgba(15,23,42,0.08)] lg:hidden">
          <p className="mb-1 text-center text-xs font-medium text-slate-600">Free visit · No booking fee</p>
          <WhatsAppButton propertyId={property.property_id} propertyTitle={property.title} phoneNumber={businessNumber} campaign={tag} />
        </aside>
      )}
    </>
  );
}
