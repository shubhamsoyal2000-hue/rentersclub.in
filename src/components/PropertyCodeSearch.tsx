"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRight } from "lucide-react";

export default function PropertyCodeSearch() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) {
      setError("Please enter a property code.");
      return;
    }
    setError("");
    router.push(`/p/${encodeURIComponent(trimmed)}`);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex gap-2">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            aria-label="Property code"
            aria-invalid={Boolean(error)}
            value={code}
            onChange={(e) => { setCode(e.target.value); setError(""); }}
            placeholder="e.g. 101"
            className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-3.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-5 py-3.5 text-sm font-semibold text-white hover:bg-emerald-950 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2 shrink-0"
        >
          Find <ArrowRight className="h-4 w-4" />
        </button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
    </form>
  );
}
