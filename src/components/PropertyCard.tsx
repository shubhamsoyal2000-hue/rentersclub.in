"use client";

import Image from "next/image";
import Link from "next/link";
import { MapPin, Bed, Bath, IndianRupee, Heart, Sofa, ShieldCheck } from "lucide-react";
import { Property } from "@/lib/types";
import { useSavedProperties } from "@/hooks/useSavedProperties";

interface PropertyCardProps {
  property: Property;
}

export default function PropertyCard({ property }: PropertyCardProps) {
  const { isSaved, toggle } = useSavedProperties();
  const saved = isSaved(property.id);
  const coverPhoto = property.photos[0] ?? null;

  return (
    <div className="card group overflow-hidden hover:shadow-md transition-shadow">
      {/* Photo */}
      <div className="relative h-52 bg-slate-100">
        {coverPhoto ? (
          <Image
            src={coverPhoto}
            alt={property.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="text-slate-400 text-sm">No photo yet</span>
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          <span className="rounded-full bg-blue-700 px-2.5 py-1 text-xs font-semibold text-white">
            {property.property_type}
          </span>
          {property.is_rented && (
            <span className="rounded-full bg-slate-800 px-2.5 py-1 text-xs font-semibold text-white">
              Rented
            </span>
          )}
          {!property.is_rented && property.availability === "Coming Soon" && (
            <span className="rounded-full bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white">
              Coming Soon
            </span>
          )}
        </div>

        {/* Verified badge */}
        <div className="absolute bottom-3 left-3">
          <span className="flex items-center gap-1 rounded-full bg-emerald-600/90 backdrop-blur-sm px-2.5 py-1 text-xs font-semibold text-white">
            <ShieldCheck className="h-3 w-3" />
            Verified
          </span>
        </div>

        {/* Save button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            toggle(property.id);
          }}
          className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-sm transition-colors hover:bg-white"
          aria-label={saved ? "Remove from shortlist" : "Save to shortlist"}
        >
          <Heart
            className={`h-4 w-4 transition-colors ${saved ? "fill-red-500 text-red-500" : "text-slate-400"}`}
          />
        </button>
      </div>

      {/* Content */}
      <Link href={`/properties/${property.id}`} className="block p-4">
        <div className="mb-1 flex items-start justify-between gap-2">
          <h3 className="font-semibold text-slate-900 line-clamp-1 text-sm leading-5">
            {property.title}
          </h3>
          <span className="shrink-0 text-xs text-slate-400 font-mono">
            {property.property_id}
          </span>
        </div>

        <div className="flex items-center gap-1 text-slate-500 text-xs mt-1">
          <MapPin className="h-3 w-3 shrink-0" />
          <span className="line-clamp-1">{property.approximate_location}</span>
        </div>

        <div className="mt-3 flex items-center gap-3 text-xs text-slate-600">
          <span className="flex items-center gap-1">
            <Bed className="h-3.5 w-3.5" />
            {property.bedrooms} Bed
          </span>
          <span className="flex items-center gap-1">
            <Bath className="h-3.5 w-3.5" />
            {property.bathrooms} Bath
          </span>
          <span className="flex items-center gap-1">
            <Sofa className="h-3.5 w-3.5" />
            {property.furnishing_status}
          </span>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-0.5">
              <IndianRupee className="h-4 w-4 text-slate-900" />
              <span className="text-lg font-bold text-slate-900">
                {property.rent.toLocaleString("en-IN")}
              </span>
              <span className="text-xs text-slate-500 ml-0.5">/mo</span>
            </div>
            <p className="text-xs text-emerald-600 font-medium mt-0.5">Zero brokerage</p>
          </div>
          <span className="text-xs font-medium text-blue-700 group-hover:underline">
            View details →
          </span>
        </div>
      </Link>
    </div>
  );
}
