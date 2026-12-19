"use client";

import Link from "next/link";
import { listingsEnabled } from "@/lib/listings";
import { useState } from "react";
import { Menu, X, Home } from "lucide-react";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#e6e1d4] bg-[#f8f5ed]/95 backdrop-blur-sm">
      <div className="mx-auto max-w-[85rem] px-5 sm:px-8 lg:px-12">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#183e33]">
              <Home className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight text-[#183e33]">
              Renters Club
            </span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <Link
              href="/properties"
              className="text-sm font-medium text-slate-600 hover:text-emerald-900 transition-colors"
            >
              Properties
            </Link>
            {listingsEnabled && <Link
              href="/#property-code"
              className="text-sm font-medium text-slate-600 hover:text-emerald-900 transition-colors"
            >
              Enter Code
            </Link>}
            <Link href="/#list-your-flat" className="text-sm font-medium text-[#465b4a] hover:text-emerald-900">For owners</Link>
            <Link href="/properties" className="btn-primary rounded-full px-4 py-2 text-xs">
              Browse rentals
            </Link>
          </nav>

          <button
            className="md:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-navigation"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {open && (
          <div id="mobile-navigation" className="border-t border-[#e6e1d4] py-4 md:hidden">
            <nav className="flex flex-col gap-3">
              <Link
                href="/properties"
                className="text-sm font-medium text-slate-600 py-1"
                onClick={() => setOpen(false)}
              >
                Properties
              </Link>
              {listingsEnabled && <Link
                href="/#property-code"
                className="text-sm font-medium text-slate-600 py-1"
                onClick={() => setOpen(false)}
              >
                Enter Property Code
              </Link>}
              <Link href="/#list-your-flat" className="py-1 text-sm font-medium text-[#465b4a]" onClick={() => setOpen(false)}>For owners</Link>
              <Link
                href="/properties"
                className="btn-primary w-full text-center text-sm"
                onClick={() => setOpen(false)}
              >
                Browse rentals
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
