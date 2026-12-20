import { FURNISHING_STATUSES, PROPERTY_TYPES, type Property, type FurnishingStatus, type PropertyType } from "@/lib/types";

export const maxPhotoCount = 12;
export const maxPhotoBytes = 280_000;
export const maxPublishBytes = 3_650_000;

export function parseListingFields(form: FormData): Omit<Property, "id" | "property_id" | "photos" | "created_at" | "updated_at"> {
  const field = (name: string, max: number) => {
    const value = form.get(name);
    if (typeof value !== "string" || value.length > max) throw new Error(`Check ${name}.`);
    return value.trim();
  };
  const amount = (name: string, min: number, max: number) => {
    const value = field(name, 9);
    if (!/^\d+$/.test(value)) throw new Error(`Enter a valid ${name}.`);
    const integer = Number(value);
    if (integer < min || integer > max) throw new Error(`Check ${name}.`);
    return integer;
  };
  const title = field("title", 95);
  const location = field("location", 95);
  const floor = field("floor / lift", 65);
  if (title.length < 8 || location.length < 4 || !floor) throw new Error("Add a title, area and floor / lift details.");
  const type = field("type", 7) as PropertyType;
  const furnishing = field("furnishing", 30) as FurnishingStatus;
  const availability = field("availability", 20);
  const balcony = field("balcony", 16);
  const parking = field("parking", 16);
  if (!PROPERTY_TYPES.includes(type) || !FURNISHING_STATUSES.includes(furnishing) ||
      !["Available", "Coming Soon"].includes(availability) ||
      !["Yes", "No", "Not confirmed"].includes(balcony) ||
      !["Yes", "No", "Not confirmed"].includes(parking)) {
    throw new Error("Check the selected property details.");
  }
  const electricity = field("electricity", 65);
  const lockIn = field("lock-in", 45);
  const amenities = field("amenities", 220).split(",").map(x => x.trim()).filter(Boolean).slice(0, 12);
  return {
    title, approximate_location: location, landmark: null,
    rent: amount("rent", 1000, 5000000), deposit: amount("deposit", 0, 5000000), maintenance: 0,
    property_type: type, furnishing_status: furnishing,
    bedrooms: type === "1RK" ? 0 : Number(type[0]), bathrooms: amount("bathrooms", 1, 8),
    amenities, availability: availability as Property["availability"], is_rented: false,
    rental_terms: {
      floor, balcony: balcony === "No" ? "No balcony" : balcony === "Yes" ? "Available" : "",
      parking: parking === "No" ? "Not available" : parking === "Yes" ? "Available" : "",
      electricity, lock_in: lockIn, management: "",
    },
  };
}
