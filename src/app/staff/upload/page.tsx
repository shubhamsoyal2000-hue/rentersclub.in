import { cookies, headers } from "next/headers";
import type { Metadata } from "next";
import { checkStaffSession, staffCookie, staffIsConfigured, staffKeyEnabled } from "@/lib/staff/session";
import { googleConfig } from "@/lib/staff/google";
import UploadForm from "./upload-form";

export const metadata: Metadata = {
  title: "Staff photo uploader",
  robots: {index:false, follow:false},
};

export default async function UploadPage() {
  const ready = staffIsConfigured();
  const google = googleConfig();
  const showGoogle = Boolean(google && (await headers()).get("host") === new URL(google.origin).host);
  const hasSession = checkStaffSession((await cookies()).get(staffCookie)?.value);
  return (
    <main className="min-h-screen bg-[#f8f5ed] px-4 py-7 text-[#183e33] sm:py-12">
      <div className="mx-auto max-w-2xl">
        <p className="rc-kicker mb-2">Renters Club · Staff only</p>
        <h1 className="rc-display text-4xl tracking-tight sm:text-5xl">Add a rental</h1>
        <p className="mt-2 text-sm text-[#546255]">Add the details, pick your photos and publish when they’re ready.</p>
        {ready ? <UploadForm signedIn={hasSession} showGoogle={showGoogle} showKey={staffKeyEnabled()} /> : <p className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4">Staff uploads aren’t configured yet. Existing listings and enquiries still work.</p>}
      </div>
    </main>
  );
}
