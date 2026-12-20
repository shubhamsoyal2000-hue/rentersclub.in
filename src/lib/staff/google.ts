import "server-only";
export {verifyGoogleOwner} from "./google-verify";

export const googleCallback = "/api/staff/google/callback";
export const transactionCookie = "__Host-rc_google_tx";
export const transactionAge = 600;

export function googleConfig() {
  const { RC_GOOGLE_ORIGIN:origin, RC_GOOGLE_CLIENT_ID:id, RC_GOOGLE_CLIENT_SECRET:secret, RC_GOOGLE_OWNER_EMAIL:email }=process.env;
  if (!origin || !/^https:\/\/[a-z0-9.-]+$/i.test(origin) || !id || !/^[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(id) || !secret ||
      !email || !/^[^@\s]+@[^@\s]+$/.test(email)) return null;
  return {origin,id,secret,email};
}
