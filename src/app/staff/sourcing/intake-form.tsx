"use client";
import {useState, type FormEvent} from "react";
import {useRouter} from "next/navigation";
import {sourcingSources} from "@/lib/staff/sourcing";

const input="mt-1 block w-full rounded-xl border border-[#bac2b5] bg-white p-2.5 text-base";
export default function IntakeForm() {
  const router=useRouter();
  const [working,setWorking]=useState(false);
  const [feedback,setFeedback]=useState("");
  const [error,setError]=useState(false);
  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (working) return;
    const form=e.currentTarget;
    setWorking(true);setFeedback("");setError(false);
    try {
      const response=await fetch("/api/staff/sourcing",{method:"POST",body:new FormData(form)});
      const result=await response.json();
      if (!response.ok) throw Error(result.error || "Couldn’t save the contacts.");
      setFeedback(result.added+" added · "+result.duplicates+" duplicates skipped");
      form.reset();
      router.refresh();
    } catch(reason) {
      setError(true);setFeedback(reason instanceof Error?reason.message:"Please try again.");
    } finally {setWorking(false);}
  }
  return <form onSubmit={submit} className="space-y-3">
    <input type="hidden" name="action" value="add"/>
    <fieldset disabled={working} className="space-y-3">
      <label className="block font-medium">Phone numbers<textarea name="phones" required rows={5} maxLength={2000} className={input+" font-mono"} placeholder="Paste up to 25 Indian mobile numbers, one per line"/></label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label>Source<select name="source" required className={input}>{sourcingSources.map(s=><option key={s}>{s}</option>)}</select></label>
        <label>Area (optional)<input name="area" maxLength={100} className={input} placeholder="Sector or neighbourhood"/></label>
      </div>
      <label className="block">Source reference (optional)<input name="source_reference" maxLength={160} className={input} placeholder="Board photo filename, referral or post reference"/></label>
      <button className="min-h-11 rounded-xl bg-[#183e33] px-4 text-sm font-semibold text-white" type="submit">{working?"Saving…":"Save contacts"}</button>
    </fieldset>
    {feedback && <p role={error?"alert":"status"} className={error?"text-sm text-red-800":"text-sm font-semibold text-[#183e33]"}>{feedback}</p>}
  </form>;
}
