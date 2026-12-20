"use client";
import {useEffect,useState} from "react";
export default function ResumeGoogle({destination,failed}:{destination:"leads"|"upload";failed:boolean}) {
  const [target,setTarget]=useState(`/staff/${destination}`);
  useEffect(()=>{
    let fragment="";
    try {
      const stored=sessionStorage.getItem("rc:google-draft-fragment");
      sessionStorage.removeItem("rc:google-draft-fragment");
      if (destination==="upload" && stored?.startsWith("#")) fragment=stored;
    } catch { /* IndexedDB draft remains untouched. */ }
    const path=`/staff/${destination}`+fragment;
    if (!failed) window.location.replace(path);
    else setTarget(path);
  },[destination,failed]);
  return <main className="mx-auto max-w-lg p-6">
    <h1 className="text-xl font-bold">{failed ? "Google sign-in wasn’t completed" : "Returning to Renters Club…"}</h1>
    {failed && <p className="my-3">Try the authorized Google account or use the staff access key if it is enabled.</p>}
    <a href={target} className="underline">Return to staff area</a>
  </main>;
}
