import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PhotoGallery from "@/components/PhotoGallery";
import WhatsAppButton from "@/components/WhatsAppButton";
import SaveButton from "@/components/SaveButton";
import { Property } from "@/lib/types";
import { MapPin, IndianRupee, CheckCircle, ArrowLeft, Hash } from "lucide-react";
import type { Metadata } from "next";

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "919999999999";

async function getProperty(id: string): Promise<Property | null> {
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
  const property = await getProperty(id);
  if (!property) return { title: "Property Not Found" };

  return {
    title: `${property.title} — ${property.property_type} in ${property.approximate_location}`,
    description: `${property.property_type} for rent at ₹${property.rent.toLocaleString("en-IN")}/mo. ${property.furnishing_status}. ${property.approximate_location}. Zero brokerage.`,
    openGraph: {
      title: property.title,
      description: `₹${property.rent.toLocaleString("en-IN")}/mo · ${property.furnishing_status} · ${property.approximate_location}`,
      images: property.photos[0] ? [{ url: property.photos[0] }] : [],
    },
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const property = await getProperty(id);

  if (!property) notFound();

  const photos = property.photos ?? [];

  const details = [
    { label: "Property Type", value: property.property_type },
    {
      label: "Bedrooms",
      value: `${property.bedrooms} Bedroom${property.bedrooms !== 1 ? "s" : ""}`,
    },
    {
      label: "Bathrooms",
      value: `${property.bathrooms} Bathroom${property.bathrooms !== 1 ? "s" : ""}`,
    },
    { label: "Furnishing", value: property.furnishing_status },
    {
      label: "Availability",
      value: property.is_rented ? "Rented" : property.availability,
    },
    ...(property.landmark ? [{ label: "Landmark", value: property.landmark }] : []),
  ];

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          <Link
            href="/properties"
            className="mb-6 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to listings
          </Link>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Left column */}
            <div className="lg:col-span-2 space-y-5">
              <PhotoGallery photos={photos} title={property.title} />

              {/* Details */}
              <div className="card p-5">
                <h2 className="mb-4 font-semibold text-slate-900">
                  Property Details
                </h2>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
                  {details.map((d) => (
                    <div key={d.label}>
                      <dt className="text-xs text-slate-500">{d.label}</dt>
                      <dd className="mt-0.5 text-sm font-medium text-slate-900">
                        {d.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Amenities */}
              {property.amenities.length > 0 && (
                <div className="card p-5">
                  <h2 className="mb-4 font-semibold text-slate-900">
                    Amenities
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {property.amenities.map((amenity) => (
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
                  <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-blue-700" />
                  <div>
                    <p className="font-medium text-slate-900">
                      {property.approximate_location}
                    </p>
                    {property.landmark && (
                      <p className="text-slate-500 mt-0.5">
                        Near {property.landmark}
                      </p>
                    )}
                    <p className="mt-2 text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-1.5 inline-block">
                      Approximate location shown for privacy. Exact address
                      shared after scheduling a visit.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right column — Pricing & CTA */}
            <div className="space-y-4">
              {/* Title & ID */}
              <div className="card p-5">
                <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                  <Hash className="h-3 w-3" />
                  {property.property_id}
                </div>
                <h1 className="text-xl font-bold text-slate-900 leading-snug">
                  {property.title}
                </h1>
                <div className="flex items-center gap-1.5 mt-2 text-sm text-slate-500">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  {property.approximate_location}
                </div>
                <div className="mt-3">
                  {property.is_rented ? (
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                      Currently Rented
                    </span>
                  ) : (
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                      {property.availability}
                    </span>
                  )}
                </div>
              </div>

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
                    <span className="text-sm text-slate-500">
                      Security Deposit
                    </span>
                    <span className="text-sm font-semibold text-slate-900">
                      ₹{property.deposit.toLocaleString("en-IN")}
                    </span>
                  </div>
                  {property.maintenance > 0 && (
                    <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                      <span className="text-sm text-slate-500">Maintenance</span>
                      <span className="text-sm font-semibold text-slate-900">
                        ₹{property.maintenance.toLocaleString("en-IN")}/mo
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-sm text-slate-500">Brokerage</span>
                    <span className="text-sm font-bold text-emerald-600">
                      Zero
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              {!property.is_rented && (
                <div className="space-y-3">
                  <WhatsAppButton
                    propertyId={property.property_id}
                    propertyTitle={property.title}
                    phoneNumber={WHATSAPP_NUMBER}
                  />
                  <SaveButton propertyId={property.id} />
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
