import Link from "next/link";
import { Home, ShieldCheck, Banknote, CalendarCheck } from "lucide-react";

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
              Your local rental specialists in Sushant Lok Phase 1, Gurgaon. Transparent pricing and coordinated visits.
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-400">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm">
              {[
                { label: "Home", href: "/" },
                { label: "All Properties", href: "/properties" },
                { label: "1BHK Rentals", href: "/properties?type=1BHK" },
                { label: "2BHK Rentals", href: "/properties?type=2BHK" },
                { label: "3BHK Rentals", href: "/properties?type=3BHK" },
                { label: "Enter Property Code", href: "/#property-code" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-400">
              Our Promise
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                <span>Local rental assistance</span>
              </li>
              <li className="flex items-start gap-2">
                <Banknote className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                <span>15 days’ rent brokerage on closure</span>
              </li>
              <li className="flex items-start gap-2">
                <CalendarCheck className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                <span>Free property visits</span>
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
