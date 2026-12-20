import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { googleConfig } from "@/lib/staff/google";
import { rentersDB } from "@/lib/renters-db";

export const staffCookie = "rc_staff";
export const staffSessionAge = 30 * 24 * 60 * 60;

function key() {
  const value = process.env.RC_STAFF_ACCESS_KEY || "";
  return /^[A-Za-z0-9_-]{43,86}$/.test(value) ? value : null;
}

export function staffKeyEnabled() {
  return process.env.RC_STAFF_KEY_DISABLED !== "true";
}

export function staffIsConfigured() {
  return Boolean(key() && rentersDB() && (staffKeyEnabled() || googleConfig()));
}

function same(left: string, right: string) {
  return timingSafeEqual(createHash("sha256").update(left).digest(), createHash("sha256").update(right).digest());
}

export function checkStaffKey(candidate: string) {
  const secret = key();
  return staffKeyEnabled() && !!secret && candidate.length <= 86 && same(candidate, secret);
}

function sign(expiry: string, secret: string, method: "key"|"google") {
  if (method === "google") {
    const config=googleConfig();
    if (!config) throw Error("Google sign-in unavailable");
    return createHmac("sha256", secret).update(`renters-club:google-session:v1:${expiry}:${config.id}:${config.email}`).digest("base64url");
  }
  return createHmac("sha256", secret).update(`renters-club:staff-session:v1:${expiry}`).digest("base64url");
}

export function createStaffSession(method: "key"|"google" = "key") {
  const secret = key();
  if (!secret) throw new Error("Staff access is not configured.");
  const expiry = String(Math.floor(Date.now() / 1000) + staffSessionAge);
  return `${method === "google" ? "g." : ""}${expiry}.${sign(expiry, secret, method)}`;
}

export function checkStaffSession(token: string | undefined) {
  const secret = key();
  if (!secret || !token || !/^(g\.)?\d{10,13}\.[A-Za-z0-9_-]{43}$/.test(token)) return false;
  const google=token.startsWith("g.");
  if (google ? !googleConfig() : !staffKeyEnabled()) return false;
  const [expiry, signature] = (google ? token.slice(2) : token).split(".");
  const now = Math.floor(Date.now() / 1000);
  return Number(expiry) > now && Number(expiry) <= now + staffSessionAge && same(signature, sign(expiry, secret, google ? "google" : "key"));
}

export function sameStaffOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  // In production, accept only the canonical site (and the project's HTTPS previews).
  const target = request.nextUrl.origin;
  const canonical = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const preview = process.env.VERCEL_URL;
  return origin === process.env.RC_STAFF_ORIGIN || origin === target ||
    Boolean(canonical && origin === `https://${canonical}`) ||
    Boolean(preview && origin === `https://${preview}`);
}
