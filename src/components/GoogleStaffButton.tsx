"use client";
import {useState} from "react";
export default function GoogleStaffButton({destination}:{destination:"upload"|"leads"}) {
  const [error,setError]=useState(false);
  function begin() {
    const hash=destination==="upload" ? window.location.hash : "";
    try {
      if (hash) sessionStorage.setItem("rc:google-draft-fragment",hash);
      else sessionStorage.removeItem("rc:google-draft-fragment");
    } catch {
      if (hash) {setError(true);return;}
    }
    window.location.assign(`/api/staff/google/start?next=${destination}`);
  }
  return <>
    <button type="button" className="btn-primary min-h-11 w-full sm:w-auto" onClick={begin}>Continue with Google</button>
    {error && <p role="alert" className="mt-2 text-sm text-red-800">This browser couldn’t keep your draft link during sign-in. Sign in from the plain uploader page first, then reopen your draft link.</p>}
  </>;
}
