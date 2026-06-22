import { createClient } from "@/lib/supabase/server";
import AdminNav from "@/components/AdminNav";
import Link from "next/link";
import { Building2, CheckCircle, Clock, PlusCircle } from "lucide-react";

export default async function AdminDashboardPage() {
  let total: number | null = 0;
  let available: number | null = 0;
  let rented: number | null = 0;
  let recent: { id: string; property_id: string; title: string; rent: number; property_type: string; is_rented: boolean; created_at: string }[] | null = [];

  try {
    const supabase = await createClient();
    const [r1, r2, r3] = await Promise.all([
      supabase.from("properties").select("*", { count: "exact", head: true }),
      supabase.from("properties").select("*", { count: "exact", head: true }).eq("is_rented", false),
      supabase.from("properties").select("*", { count: "exact", head: true }).eq("is_rented", true),
    ]);
    total = r1.count;
    available = r2.count;
    rented = r3.count;

    const { data } = await supabase
      .from("properties")
      .select("id, property_id, title, rent, property_type, is_rented, created_at")
      .order("created_at", { ascending: false })
      .limit(5);
    recent = data;
  } catch {
    // Supabase not configured yet
  }

  const stats = [
    { label: "Total Properties", value: total ?? 0, icon: Building2, color: "text-blue-700 bg-blue-50" },
    { label: "Available", value: available ?? 0, icon: CheckCircle, color: "text-emerald-700 bg-emerald-50" },
    { label: "Rented", value: rented ?? 0, icon: Clock, color: "text-slate-600 bg-slate-100" },
  ];

  return (
    <div className="flex h-screen bg-slate-50">
      <AdminNav />
      <div className="flex-1 overflow-auto">
        <div className="border-b border-slate-200 bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold text-slate-900">Dashboard</h1>
            <Link href="/admin/properties/new" className="btn-primary text-xs px-4 py-2">
              <PlusCircle className="h-4 w-4" />
              Add Property
            </Link>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Stats */}
          <div className="grid gap-4 sm:grid-cols-3">
            {stats.map((stat) => (
              <div key={stat.label} className="card p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{stat.label}</p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">
                      {stat.value}
                    </p>
                  </div>
                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <stat.icon className="h-5 w-5" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Recent properties */}
          <div className="card">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h2 className="font-semibold text-slate-900">Recent Properties</h2>
              <Link
                href="/admin/properties"
                className="text-xs text-blue-700 hover:underline"
              >
                View all
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {(recent ?? []).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between px-5 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {p.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {p.property_id} &middot; ₹{p.rent.toLocaleString("en-IN")}/mo
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        p.is_rented
                          ? "bg-slate-100 text-slate-600"
                          : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {p.is_rented ? "Rented" : "Available"}
                    </span>
                    <Link
                      href={`/admin/properties/${p.id}/edit`}
                      className="text-xs text-blue-700 hover:underline"
                    >
                      Edit
                    </Link>
                  </div>
                </div>
              ))}
              {!recent?.length && (
                <p className="px-5 py-4 text-sm text-slate-400">
                  No properties yet.{" "}
                  <Link href="/admin/properties/new" className="text-blue-700 hover:underline">
                    Add one
                  </Link>
                  .
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
