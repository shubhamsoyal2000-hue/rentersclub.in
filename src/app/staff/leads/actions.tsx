"use client";
import { useState, type FormEvent, type ReactNode } from "react";

export default function LeadForm({children, route="/api/staff/leads", reload = true, method="POST", askBefore}: {
  children:ReactNode; route?:string; reload?:boolean; method?:"POST"|"DELETE"; askBefore?:string;
}) {
  const [working,setWorking]=useState(false);
  const [feedback,setFeedback]=useState("");
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (working || (askBefore && !window.confirm(askBefore))) return;
    const form = new FormData(event.currentTarget, (event.nativeEvent as SubmitEvent).submitter);
    setWorking(true);
    setFeedback("");
    try {
      const result = await fetch(route,{method,body:method==="POST" ? form : undefined});
      const response = await result.json().catch(() => ({}));
      if (!result.ok) throw Error(response.error || "Couldn’t save that change.");
      if (reload) { window.location.reload(); return; }
    } catch (reason) {
      setFeedback(reason instanceof Error ? reason.message : "Please try again.");
    }
    setWorking(false);
  }
  return <form onSubmit={submit}>
    <fieldset disabled={working} className="min-w-0">{children}</fieldset>
    {working && <p role="status" className="mt-2 text-sm">Saving…</p>}
    {feedback && <p role="alert" className="mt-2 text-sm text-red-800">{feedback}</p>}
  </form>;
}
