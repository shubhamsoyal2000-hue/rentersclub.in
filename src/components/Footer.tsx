import Link from "next/link";
import { Home, Shield, Eye, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
                <Home className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-bold text-white">
                Renters<span className="text-blue-400">Club</span>
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Find your next home without paying brokerage. Honest, transparent
              rentals in Sushant Lok Phase 1, Gurgaon.
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-400">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/properties"
                  className="hover:text-white transition-colors"
                >
                  All Properties
                </Link>
              </li>
              <li>
                <Link
                  href="/properties?type=1BHK"
                  className="hover:text-white transition-colors"
                >
                  1BHK Rentals
                </Link>
              </li>
              <li>
                <Link
                  href="/properties?type=2BHK"
                  className="hover:text-white transition-colors"
                >
                  2BHK Rentals
                </Link>
              </li>
              <li>
                <Link
                  href="/properties?type=3BHK"
                  className="hover:text-white transition-colors"
                >
                  3BHK Rentals
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-400">
              Our Values
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <Heart className="h-4 w-4 text-blue-400 shrink-0" />
                <span>Honesty in every listing</span>
              </li>
              <li className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-blue-400 shrink-0" />
                <span>Trust through verification</span>
              </li>
              <li className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-blue-400 shrink-0" />
                <span>Full transparency, no hidden costs</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
          <p>
            &copy; {new Date().getFullYear()} Renters Club. All rights reserved.
            &nbsp;&middot;&nbsp; Sushant Lok Phase 1, Gurgaon.
          </p>
        </div>
      </div>
    </footer>
  );
}
