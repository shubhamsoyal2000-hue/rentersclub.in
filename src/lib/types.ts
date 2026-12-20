export type PropertyType = "1RK" | "1BHK" | "2BHK" | "3BHK";
export type FurnishingStatus = "Unfurnished" | "Semi-Furnished" | "Fully Furnished";
export type AvailabilityStatus = "Available" | "Coming Soon";

export interface Property {
  id: string;
  property_id: string;
  title: string;
  rent: number;
  deposit: number;
  maintenance: number;
  property_type: PropertyType;
  furnishing_status: FurnishingStatus;
  bedrooms: number;
  bathrooms: number;
  approximate_location: string;
  landmark: string | null;
  amenities: string[];
  photos: string[];
  /** Preserve the selected lead photo when a previous experiment no longer applies. */
  cover_test_paused?: boolean;
  availability: AvailabilityStatus;
  is_rented: boolean;
  rental_terms?: { floor: string; balcony: string; parking: string; lock_in: string; electricity: string; management: string };
  created_at: string;
  updated_at: string;
}

export type PropertyInsert = Omit<Property, "id" | "created_at" | "updated_at">;
export type PropertyUpdate = Partial<PropertyInsert>;

export const PROPERTY_TYPES: PropertyType[] = ["1RK", "1BHK", "2BHK", "3BHK"];

export const FURNISHING_STATUSES: FurnishingStatus[] = [
  "Unfurnished",
  "Semi-Furnished",
  "Fully Furnished",
];

export const AMENITIES_LIST = [
  "Air Conditioning",
  "Geyser",
  "Parking",
  "Lift",
  "Security",
  "Power Backup",
  "Gym",
  "Swimming Pool",
  "Club House",
  "Garden",
  "CCTV",
  "Intercom",
  "Modular Kitchen",
  "Wardrobe",
  "Gas Pipeline",
  "Water Purifier",
  "Washing Machine",
  "Refrigerator",
  "Microwave",
  "TV",
];

export const APPROXIMATE_LOCATIONS = [
  "Sushant Lok Phase 1 - Block A",
  "Sushant Lok Phase 1 - Block B",
  "Sushant Lok Phase 1 - Block C",
  "Sushant Lok Phase 1 - Block D",
  "Sushant Lok Phase 1 - Block E",
  "Sushant Lok Phase 1 - Block F",
  "Sushant Lok Phase 1 - Block G",
  "Sushant Lok Phase 1 - Block H",
  "Sushant Lok Phase 1 - Block J",
  "Sushant Lok Phase 1 - Block K",
  "Sushant Lok Phase 1 - Block L",
  "Sushant Lok Phase 1 - Block M",
  "Sushant Lok Phase 1 - Block N",
  "Sushant Lok Phase 1 - Block P",
  "Sushant Lok Phase 1 - Block Q",
  "Sushant Lok Phase 1 - Block R",
  "Sushant Lok Phase 1 - Main Market",
  "Sushant Lok Phase 1 - Near HUDA City Centre",
];
