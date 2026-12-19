"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, Home } from "lucide-react";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-900">
              <Home className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-bold text-slate-900">
              Renters<span className="text-emerald-900">Club</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <Link
              href="/properties"
              className="text-sm font-medium text-slate-600 hover:text-emerald-900 transition-colors"
            >
              Properties
            </Link>
            <Link
              href="/#property-code"
              className="text-sm font-medium text-slate-600 hover:text-emerald-900 transition-colors"
            >
              Enter Code
            </Link>
            <Link href="/properties" className="btn-primary text-xs px-4 py-2">
              Browse Properties
            </Link>
          </nav>

          <button
            className="md:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {open && (
          <div className="border-t border-slate-100 py-4 md:hidden">
            <nav className="flex flex-col gap-3">
              <Link
                href="/properties"
                className="text-sm font-medium text-slate-600 py-1"
                onClick={() => setOpen(false)}
              >
                Properties
              </Link>
              <Link
                href="/#property-code"
                className="text-sm font-medium text-slate-600 py-1"
                onClick={() => setOpen(false)}
              >
                Enter Property Code
              </Link>
              <Link
                href="/properties"
                className="btn-primary w-full text-center text-sm"
                onClick={() => setOpen(false)}
              >
                Browse Properties
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
