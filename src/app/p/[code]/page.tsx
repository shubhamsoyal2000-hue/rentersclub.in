import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PropertyCodeSearch from "@/components/PropertyCodeSearch";
import { listingsEnabled } from "@/lib/listings";
import { listFreshListings } from "@/lib/fresh-inventory";

export const revalidate = 0;

async function findPropertyByCode(code: string) {
  const lookup = code.trim().toUpperCase().replace(/^RC-?/, "");
  if (!/^[A-Z0-9-]{1,32}$/.test(lookup)) return null;
  const fresh = (await listFreshListings()).find((p) => p.property_id === `RC-${lookup}`);
  if (fresh || !listingsEnabled) return fresh ?? null;
  try {
    const supabase = await createClient();
    // Try exact match first, then RC-prefixed
    const { data } = await supabase
      .from("properties")
      .select("id, property_id")
      .or(`property_id.ilike.${code},property_id.ilike.RC-${code}`)
      .limit(1)
      .single();
    return data;
  } catch {
    return null;
  }
}

export default async function PropertyCodePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  if (!listingsEnabled && !(await listFreshListings()).length) redirect("/properties");
  const { code } = await params;
  const property = await findPropertyByCode(decodeURIComponent(code));

  if (property) {
    redirect(`/properties/${property.id}`);
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="w-full max-w-md text-center">
          <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100">
            <span className="text-3xl font-bold text-amber-600">{decodeURIComponent(code)}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">
            Property not found
          </h1>
          <p className="text-slate-500 mb-8 text-sm">
            We couldn&apos;t find a property with code <strong>{decodeURIComponent(code)}</strong>.
            Check the board again or try a different code.
          </p>
          <div className="card p-5 text-left">
            <p className="text-sm font-medium text-slate-700 mb-3">Try another code</p>
            <PropertyCodeSearch />
          </div>
          <Link href="/properties" className="mt-4 inline-block text-sm text-blue-700 hover:underline">
            Browse all properties instead
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
