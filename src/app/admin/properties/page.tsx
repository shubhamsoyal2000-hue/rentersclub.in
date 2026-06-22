import { createClient } from "@/lib/supabase/server";
import AdminNav from "@/components/AdminNav";
import Link from "next/link";
import { Property } from "@/lib/types";
import { PlusCircle, Pencil } from "lucide-react";

export default async function AdminPropertiesPage() {
  let properties: Property[] = [];

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("properties")
      .select("*")
      .order("created_at", { ascending: false });
    properties = (data as Property[]) ?? [];
  } catch {
    // Supabase not configured yet
  }

  return (
    <div className="flex h-screen bg-slate-50">
      <AdminNav />
      <div className="flex-1 overflow-auto">
        <div className="border-b border-slate-200 bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold text-slate-900">
              Properties ({properties.length})
            </h1>
            <Link href="/admin/properties/new" className="btn-primary text-xs px-4 py-2">
              <PlusCircle className="h-4 w-4" />
              Add Property
            </Link>
          </div>
        </div>

        <div className="p-6">
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50">
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">
                      ID
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">
                      Title
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">
                      Type
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">
                      Rent
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">
                      Furnishing
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {properties.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">
                        {p.property_id}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900 max-w-xs">
                        <div className="line-clamp-1">{p.title}</div>
                        <div className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                          {p.approximate_location}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {p.property_type}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        ₹{p.rent.toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {p.furnishing_status}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                            p.is_rented
                              ? "bg-slate-100 text-slate-600"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {p.is_rented ? "Rented" : p.availability}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/properties/${p.id}/edit`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                          <Pencil className="h-3 w-3" />
                          Edit
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {properties.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-8 text-center text-slate-400"
                      >
                        No properties yet.{" "}
                        <Link
                          href="/admin/properties/new"
                          className="text-blue-700 hover:underline"
                        >
                          Add your first one.
                        </Link>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
