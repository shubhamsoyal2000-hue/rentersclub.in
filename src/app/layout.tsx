import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Renters Club — Find your next home in Gurgaon",
    template: "%s | Renters Club",
  },
  description:
    "Discover rental properties in Sushant Lok Phase 1, Gurgaon. 15 days’ rent brokerage on successful closure.",
  keywords: [
    "rental",
    "Sushant Lok",
    "Gurgaon",
    "rental brokerage",
    "flat for rent",
    "1BHK",
    "2BHK",
    "3BHK",
  ],
  openGraph: {
    title: "Renters Club — Find your next home in Gurgaon",
    description:
      "Discover rental properties in Sushant Lok Phase 1, Gurgaon. Success-based brokerage.",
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
