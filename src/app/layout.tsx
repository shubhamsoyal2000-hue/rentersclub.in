import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Renters Club — Find your next home without paying brokerage",
    template: "%s | Renters Club",
  },
  description:
    "Discover verified rental properties in Sushant Lok Phase 1, Gurgaon. No brokerage. No hidden fees. Honest listings.",
  keywords: [
    "rental",
    "Sushant Lok",
    "Gurgaon",
    "no brokerage",
    "flat for rent",
    "1BHK",
    "2BHK",
    "3BHK",
  ],
  openGraph: {
    title: "Renters Club — Find your next home without paying brokerage",
    description:
      "Discover verified rental properties in Sushant Lok Phase 1, Gurgaon. No brokerage.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
