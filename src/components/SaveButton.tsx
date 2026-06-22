"use client";

import { Heart } from "lucide-react";
import { useSavedProperties } from "@/hooks/useSavedProperties";

export default function SaveButton({ propertyId }: { propertyId: string }) {
  const { isSaved, toggle } = useSavedProperties();
  const saved = isSaved(propertyId);

  return (
    <button
      onClick={() => toggle(propertyId)}
      className={`flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${
        saved
          ? "border-red-200 bg-red-50 text-red-600 focus:ring-red-400"
          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 focus:ring-blue-500"
      }`}
    >
      <Heart
        className={`h-4 w-4 transition-colors ${saved ? "fill-red-500 text-red-500" : ""}`}
      />
      {saved ? "Saved" : "Save to Shortlist"}
    </button>
  );
}
