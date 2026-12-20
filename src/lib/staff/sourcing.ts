export const sourcingSources = ["To-Let board", "Direct referral", "Owner shared", "Other"] as const;
export const sourcingStatuses = ["new", "contacted", "owner", "broker", "unavailable", "do not contact"] as const;
export const sourcingPermissions = ["unknown", "granted", "declined"] as const;
export type SourcingContact = {
  phone: string;
  source: (typeof sourcingSources)[number];
  area: string;
  source_reference: string;
  status: (typeof sourcingStatuses)[number];
  permission: (typeof sourcingPermissions)[number];
  notes: string;
  created_at: string;
  updated_at: string;
};

export function normalizeIndianMobile(raw: string) {
  const cleaned = raw.trim();
  if (!/^\+?[\d\s().-]+$/.test(cleaned)) return null;
  let digits = cleaned.replace(/\D/g, "");
  if (digits.length === 14 && digits.startsWith("0091")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  if (digits.length === 10) digits = "91" + digits;
  return /^91[6-9]\d{9}$/.test(digits) ? digits : null;
}
export function parseMobileBatch(raw: string) {
  const entries = raw.split(/[\n,;]+/).map(s => s.trim()).filter(Boolean);
  if (!entries.length || entries.length > 25) throw Error("Enter between 1 and 25 phone numbers, separated by newlines or commas.");
  const phones = entries.map((s, i) => {
    const phone = normalizeIndianMobile(s);
    if (!phone) throw Error("Check phone number " + (i + 1) + ". Enter a valid Indian mobile number.");
    return phone;
  });
  const unique = [...new Set(phones)];
  return { phones: unique, duplicateInBatch: phones.length - unique.length };
}
export function resolveContactState(status: string, permission: string) {
  if (!sourcingStatuses.some(s => s === status) || !sourcingPermissions.some(p => p === permission)) {
    throw Error("Choose a valid contact status and messaging permission.");
  }
  if (status === "do not contact" || permission === "declined") return {status:"do not contact", permission:"declined"};
  return {status, permission};
}
export function canPrepareOutreach(contact: Pick<SourcingContact,"status"|"permission">) {
  return contact.permission === "granted" && contact.status !== "do not contact" && contact.status !== "unavailable";
}
// One statement: duplicates are ignored, never updated or assigned consent.
export const insertSourcingContacts = `INSERT INTO staff_sourcing_contacts
  (phone,source,area,source_reference,created_at,updated_at)
  SELECT value, ?1, ?2, ?3, ?4, ?4 FROM json_each(?5) WHERE 1
  ON CONFLICT(phone) DO NOTHING
  RETURNING phone`;
