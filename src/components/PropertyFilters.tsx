"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState, useEffect } from "react";
import { PROPERTY_TYPES, FURNISHING_STATUSES } from "@/lib/types";
import { SlidersHorizontal } from "lucide-react";

export default function PropertyFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [minRent, setMinRent] = useState(searchParams.get("min_rent") ?? "");
  const [maxRent, setMaxRent] = useState(searchParams.get("max_rent") ?? "");

  // Sync rent inputs when URL params change (e.g. "Clear all")
  useEffect(() => {
    setMinRent(searchParams.get("min_rent") ?? "");
    setMaxRent(searchParams.get("max_rent") ?? "");
  }, [searchParams]);

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      params.delete("page");
      router.push(`/properties?${params.toString()}`);
    },
    [router, searchParams]
  );

  const clearAll = useCallback(() => {
    const q = searchParams.get("q");
    router.push(q ? `/properties?q=${q}` : "/properties");
  }, [router, searchParams]);

  const hasFilters =
    searchParams.has("type") ||
    searchParams.has("furnishing") ||
    searchParams.has("min_rent") ||
    searchParams.has("max_rent");

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <SlidersHorizontal className="h-4 w-4" />
          Filters
        </div>
        {hasFilters && (
          <button
            onClick={clearAll}
            className="text-xs text-blue-700 hover:underline font-medium"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Property Type */}
      <div>
        <p className="label">Property Type</p>
        <div className="flex flex-wrap gap-2">
          {PROPERTY_TYPES.map((type) => (
            <button
              key={type}
              onClick={() =>
                updateFilter(
                  "type",
                  searchParams.get("type") === type ? "" : type
                )
              }
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                searchParams.get("type") === type
                  ? "border-blue-700 bg-blue-700 text-white"
                  : "border-slate-200 text-slate-600 hover:border-blue-300"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Furnishing */}
      <div>
        <p className="label">Furnishing</p>
        <div className="flex flex-col gap-1.5">
          {FURNISHING_STATUSES.map((status) => (
            <label
              key={status}
              className="flex items-center gap-2 cursor-pointer"
            >
              <input
                type="radio"
                name="furnishing"
                value={status}
                checked={searchParams.get("furnishing") === status}
                onChange={() =>
                  updateFilter(
                    "furnishing",
                    searchParams.get("furnishing") === status ? "" : status
                  )
                }
                className="accent-blue-700"
              />
              <span className="text-sm text-slate-700">{status}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Rent Range */}
      <div>
        <p className="label">Monthly Rent (₹)</p>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Min"
            className="input text-sm py-2"
            value={minRent}
            onChange={(e) => setMinRent(e.target.value)}
            onBlur={(e) => updateFilter("min_rent", e.target.value)}
          />
          <input
            type="number"
            placeholder="Max"
            className="input text-sm py-2"
            value={maxRent}
            onChange={(e) => setMaxRent(e.target.value)}
            onBlur={(e) => updateFilter("max_rent", e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
