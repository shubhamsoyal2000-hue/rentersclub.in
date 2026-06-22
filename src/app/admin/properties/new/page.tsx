import AdminNav from "@/components/AdminNav";
import PropertyForm from "@/components/PropertyForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Add Property" };

export default function NewPropertyPage() {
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
            <h1 className="text-lg font-bold text-slate-900">Add New Property</h1>
          </div>
        </div>
        <div className="mx-auto max-w-3xl p-6">
          <PropertyForm mode="new" />
        </div>
      </div>
    </div>
  );
}
