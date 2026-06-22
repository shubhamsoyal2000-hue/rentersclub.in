"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { BUCKET } from "@/lib/supabase/storage";
import {
  Property,
  PropertyInsert,
  PROPERTY_TYPES,
  FURNISHING_STATUSES,
  AMENITIES_LIST,
  APPROXIMATE_LOCATIONS,
} from "@/lib/types";
import { Loader2, Upload, X, Trash2 } from "lucide-react";

interface PropertyFormProps {
  property?: Property;
  mode: "new" | "edit";
}

type FormState = Omit<PropertyInsert, "photos">;

export default function PropertyForm({ property, mode }: PropertyFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<FormState>({
    property_id: property?.property_id ?? "",
    title: property?.title ?? "",
    rent: property?.rent ?? 0,
    deposit: property?.deposit ?? 0,
    maintenance: property?.maintenance ?? 0,
    property_type: property?.property_type ?? "2BHK",
    furnishing_status: property?.furnishing_status ?? "Semi-Furnished",
    bedrooms: property?.bedrooms ?? 2,
    bathrooms: property?.bathrooms ?? 2,
    approximate_location: property?.approximate_location ?? APPROXIMATE_LOCATIONS[0],
    landmark: property?.landmark ?? "",
    amenities: property?.amenities ?? [],
    availability: property?.availability ?? "Available",
    is_rented: property?.is_rented ?? false,
  });

  const [photos, setPhotos] = useState<string[]>(property?.photos ?? []);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const toggleAmenity = (amenity: string) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    setUploading(true);
    setError("");
    const supabase = createClient();
    const uploaded: string[] = [];

    for (const file of files) {
      const ext = file.name.split(".").pop();
      const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, { cacheControl: "3600", upsert: false });

      if (uploadError) {
        setError(`Failed to upload ${file.name}: ${uploadError.message}`);
        continue;
      }

      const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
      uploaded.push(data.publicUrl);
    }

    setPhotos((prev) => [...prev, ...uploaded]);
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removePhoto = async (url: string) => {
    const supabase = createClient();
    const path = url.split(`/${BUCKET}/`)[1];
    if (path) {
      await supabase.storage.from(BUCKET).remove([path]);
    }
    setPhotos((prev) => prev.filter((p) => p !== url));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const supabase = createClient();
    const payload = { ...form, photos };

    if (mode === "new") {
      const { error } = await supabase.from("properties").insert(payload);
      if (error) {
        setError(error.message);
        setSaving(false);
        return;
      }
    } else {
      const { error } = await supabase
        .from("properties")
        .update({ ...payload, updated_at: new Date().toISOString() })
        .eq("id", property!.id);
      if (error) {
        setError(error.message);
        setSaving(false);
        return;
      }
    }

    router.push("/admin/properties");
    router.refresh();
  };

  const handleDelete = async () => {
    if (!property) return;
    if (!confirm("Delete this property? This cannot be undone.")) return;

    setDeleting(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("properties")
      .delete()
      .eq("id", property.id);

    if (error) {
      setError(error.message);
      setDeleting(false);
    } else {
      router.push("/admin/properties");
      router.refresh();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Basic Info */}
      <div className="card p-6 space-y-4">
        <h2 className="font-semibold text-slate-900">Basic Information</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="property_id">
              Property ID *
            </label>
            <input
              id="property_id"
              className="input"
              value={form.property_id}
              onChange={(e) => set("property_id", e.target.value)}
              placeholder="RC-001"
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="property_type">
              Property Type *
            </label>
            <select
              id="property_type"
              className="input"
              value={form.property_type}
              onChange={(e) => set("property_type", e.target.value as typeof form.property_type)}
              required
            >
              {PROPERTY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="label" htmlFor="title">
            Title *
          </label>
          <input
            id="title"
            className="input"
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
            placeholder="Spacious 2BHK in Block A"
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="bedrooms">
              Bedrooms *
            </label>
            <input
              id="bedrooms"
              type="number"
              className="input"
              min={0}
              value={form.bedrooms}
              onChange={(e) => set("bedrooms", Number(e.target.value))}
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="bathrooms">
              Bathrooms *
            </label>
            <input
              id="bathrooms"
              type="number"
              className="input"
              min={1}
              value={form.bathrooms}
              onChange={(e) => set("bathrooms", Number(e.target.value))}
              required
            />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="furnishing_status">
            Furnishing Status *
          </label>
          <select
            id="furnishing_status"
            className="input"
            value={form.furnishing_status}
            onChange={(e) => set("furnishing_status", e.target.value as typeof form.furnishing_status)}
          >
            {FURNISHING_STATUSES.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Pricing */}
      <div className="card p-6 space-y-4">
        <h2 className="font-semibold text-slate-900">Pricing</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="rent">
              Monthly Rent (₹) *
            </label>
            <input
              id="rent"
              type="number"
              className="input"
              min={0}
              value={form.rent}
              onChange={(e) => set("rent", Number(e.target.value))}
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="deposit">
              Security Deposit (₹) *
            </label>
            <input
              id="deposit"
              type="number"
              className="input"
              min={0}
              value={form.deposit}
              onChange={(e) => set("deposit", Number(e.target.value))}
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="maintenance">
              Maintenance (₹/mo)
            </label>
            <input
              id="maintenance"
              type="number"
              className="input"
              min={0}
              value={form.maintenance}
              onChange={(e) => set("maintenance", Number(e.target.value))}
            />
          </div>
        </div>
      </div>

      {/* Location */}
      <div className="card p-6 space-y-4">
        <h2 className="font-semibold text-slate-900">Location</h2>
        <div>
          <label className="label" htmlFor="approximate_location">
            Approximate Location *
          </label>
          <select
            id="approximate_location"
            className="input"
            value={form.approximate_location}
            onChange={(e) => set("approximate_location", e.target.value)}
            required
          >
            {APPROXIMATE_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-slate-400">
            Only approximate location is shown publicly.
          </p>
        </div>
        <div>
          <label className="label" htmlFor="landmark">
            Nearby Landmark
          </label>
          <input
            id="landmark"
            className="input"
            value={form.landmark ?? ""}
            onChange={(e) => set("landmark", e.target.value)}
            placeholder="Near MDI Gurgaon"
          />
        </div>
      </div>

      {/* Amenities */}
      <div className="card p-6">
        <h2 className="mb-4 font-semibold text-slate-900">Amenities</h2>
        <div className="flex flex-wrap gap-2">
          {AMENITIES_LIST.map((amenity) => (
            <button
              key={amenity}
              type="button"
              onClick={() => toggleAmenity(amenity)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                form.amenities.includes(amenity)
                  ? "border-blue-700 bg-blue-700 text-white"
                  : "border-slate-200 text-slate-600 hover:border-slate-300"
              }`}
            >
              {amenity}
            </button>
          ))}
        </div>
      </div>

      {/* Photos */}
      <div className="card p-6">
        <h2 className="mb-4 font-semibold text-slate-900">Photos</h2>

        <div className="flex flex-wrap gap-3 mb-4">
          {photos.map((url, idx) => (
            <div
              key={url}
              className="relative h-24 w-32 overflow-hidden rounded-xl border border-slate-200"
            >
              <Image
                src={url}
                alt={`Photo ${idx + 1}`}
                fill
                className="object-cover"
                sizes="128px"
              />
              <button
                type="button"
                onClick={() => removePhoto(url)}
                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white hover:bg-red-700"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handlePhotoUpload}
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="btn-secondary text-sm"
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          {uploading ? "Uploading..." : "Upload Photos"}
        </button>
        <p className="mt-1.5 text-xs text-slate-400">
          Upload multiple photos. First photo is used as cover.
        </p>
      </div>

      {/* Availability */}
      <div className="card p-6 space-y-4">
        <h2 className="font-semibold text-slate-900">Status</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="availability">
              Availability
            </label>
            <select
              id="availability"
              className="input"
              value={form.availability}
              onChange={(e) => set("availability", e.target.value as typeof form.availability)}
            >
              <option value="Available">Available</option>
              <option value="Coming Soon">Coming Soon</option>
            </select>
          </div>
          <div className="flex items-center gap-3 pt-6">
            <input
              id="is_rented"
              type="checkbox"
              className="h-4 w-4 accent-blue-700 cursor-pointer"
              checked={form.is_rented}
              onChange={(e) => set("is_rented", e.target.checked)}
            />
            <label
              htmlFor="is_rented"
              className="text-sm font-medium text-slate-700 cursor-pointer"
            >
              Mark as Rented
            </label>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : null}
            {saving
              ? "Saving..."
              : mode === "new"
              ? "Create Property"
              : "Save Changes"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="btn-secondary"
          >
            Cancel
          </button>
        </div>

        {mode === "edit" && (
          <button
            type="button"
            disabled={deleting}
            onClick={handleDelete}
            className="btn-danger"
          >
            {deleting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
            Delete Property
          </button>
        )}
      </div>
    </form>
  );
}
