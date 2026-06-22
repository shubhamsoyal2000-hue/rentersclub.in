import { createClient } from "@/lib/supabase/server";
import AdminNav from "@/components/AdminNav";
import PropertyForm from "@/components/PropertyForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { Property } from "@/lib/types";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Edit Property" };

export default async function EditPropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("properties")
    .select("*")
    .eq("id", id)
    .single();

  if (!data) notFound();

  const property = data as Property;

  return (
    <div className="flex h-screen bg-slate-50">
      <AdminNav />
      <div className="flex-1 overflow-auto">
        <div className="border-b border-slate-200 bg-white px-6 py-4">
          <div className="flex items-center gap-3">
            <Link
              href="/admin/properties"
              className="text-slate-400 hover:text-slate-700 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                Edit Property
              </h1>
              <p className="text-xs text-slate-400">{property.property_id}</p>
            </div>
          </div>
        </div>
        <div className="mx-auto max-w-3xl p-6">
          <PropertyForm mode="edit" property={property} />
        </div>
      </div>
    </div>
  );
}
