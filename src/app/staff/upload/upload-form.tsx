"use client";

import GoogleStaffButton from "@/components/GoogleStaffButton";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { maxPhotoBytes, maxPhotoCount } from "@/lib/staff/fields";
import { cleanDraftFields, decodeDraftLink, readDraft, saveDraft } from "@/lib/staff/draft";

type Photo = { blob: Blob; preview: string; id: string; score: number };
const inputStyle = "mt-1 block min-h-11 w-full rounded-xl border border-[#c9cebc] bg-white p-2.5 text-base";
const box = "rounded-2xl border border-[#deddd0] bg-white p-4 sm:p-6";

// Local quality hints only. We prefer useful landscape frames without shipping
// the user's unfinished photos to a scoring service.
function imageQuality(image: HTMLImageElement) {
  const sample = document.createElement("canvas");
  sample.width = 32;
  sample.height = 24;
  const ctx = sample.getContext("2d", {willReadFrequently:true});
  if (!ctx) return 0;
  ctx.drawImage(image, 0, 0, 32, 24);
  const data = ctx.getImageData(0, 0, 32, 24).data;
  let mean = 0, clipped = 0, detail = 0, last = 0;
  for (let i=0; i<data.length; i+=4) {
    const light = .2126*data[i]+.7152*data[i+1]+.0722*data[i+2];
    mean += light;
    if (light < 18 || light > 242) clipped++;
    if (i % 128) detail += Math.min(35, Math.abs(light-last));
    last = light;
  }
  const n = data.length/4;
  const orientation = image.naturalWidth / image.naturalHeight;
  return 18 - Math.abs(mean/n-145)/8 - (clipped/n)*28 +
    Math.min(8, detail/n) + (orientation >= 1.15 && orientation <= 2.1 ? 12 : 0);
}

async function decodeSource(blob: Blob): Promise<{image:HTMLImageElement;release:()=>void}> {
  const url = URL.createObjectURL(blob);
  const image = new Image();
  try {
    await new Promise<void>((resolve,reject) => {
      image.onload=()=>resolve();
      image.onerror=()=>reject(new Error("unreadable"));
      image.src=url;
    });
    if (!image.naturalWidth || !image.naturalHeight) throw new Error("unreadable");
    return {image,release:()=>URL.revokeObjectURL(url)};
  } catch (reason) {
    URL.revokeObjectURL(url);
    throw reason;
  }
}

async function prep(file: File): Promise<Photo> {
  if (!file.size || file.size > 32 * 1024 * 1024) throw new Error("too large");
  let source: Awaited<ReturnType<typeof decodeSource>>;
  try {
    source = await decodeSource(file);
  } catch {
    const {isHeic,heicTo} = await import("heic-to/csp");
    if (!await isHeic(file)) throw new Error("unreadable");
    source = await decodeSource(await heicTo({blob:file,type:"image/jpeg",quality:.86}));
  }
  const {image,release} = source;
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", {alpha:false});
    if (!context) throw new Error("unsupported");
    for (const [edge, quality] of [[1400,.80],[1200,.74],[1000,.69],[800,.64],[640,.58]]) {
      const scale = Math.min(1, edge / Math.max(image.naturalWidth, image.naturalHeight));
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      // Safari may decode WebP but not offer it as a canvas encoding format.
      const result = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/jpeg", quality));
      if (result?.type === "image/jpeg" && result.size <= maxPhotoBytes) {
        let score = 0;
        try {score = imageQuality(image);} catch { /* Scoring must never block the upload. */ }
        return {blob:result, id:crypto.randomUUID(), score, preview:URL.createObjectURL(result)};
      }
    }
    throw new Error("unsupported");
  } finally {
    release();
  }
}

export default function UploadForm({signedIn, showGoogle, showKey}: {signedIn:boolean; showGoogle:boolean; showKey:boolean}) {
  const [authed, setAuthed] = useState(signedIn);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [manualCover, setManualCover] = useState(false);
  const [working, setWorking] = useState("");
  const [error, setError] = useState("");
  const [published, setPublished] = useState<{path:string;code:string} | null>(null);
  const listingForm=useRef<HTMLFormElement>(null);
  const draftId=useRef<string|undefined>(undefined);
  const [hydrated,setHydrated]=useState(false);
  const [draftBanner,setDraftBanner]=useState("");
  const savedState=useRef({photos,manualCover});
  savedState.current={photos,manualCover};

  function persist(fields?:Record<string,unknown>, state=savedState.current){
    if(!listingForm.current || !hydrated) return;
    const values = fields ?? Object.fromEntries(new FormData(listingForm.current));
    void saveDraft({
      draftId:draftId.current,fields:cleanDraftFields(values),
      photos:state.photos.map(({blob,id,score})=>({blob,id,score})),
      manualCover:state.manualCover, updatedAt:Date.now(),
    }).catch(()=>{});
  }

  useEffect(()=>{
    if(!authed || published) return;
    let current=true;
    let restored=false;
    const apply=(fields:ReturnType<typeof cleanDraftFields>)=>{
      const form=listingForm.current;
      if(!form) return;
      for(const [name,value] of Object.entries(fields)){
        const control=form.elements.namedItem(name);
        if(typeof value==="string" && (control instanceof HTMLInputElement || control instanceof HTMLSelectElement)){
          control.value=value;
        }
      }
    };
    const importLink=()=>{
      const incoming=decodeDraftLink(window.location.hash);
      if(!incoming) return;
      const state=savedState.current;
      const form=listingForm.current;
      const priorTitle=form?.elements.namedItem("title") as HTMLInputElement|null;
      const changingDraft = draftId.current !== incoming.id;
      if(changingDraft && (state.photos.length || priorTitle?.value) &&
          !window.confirm("Open this new draft? The unfinished draft and photos on this device will be replaced.")) return;
      if(changingDraft && (state.photos.length || priorTitle?.value)){
        form?.reset();
        state.photos.forEach(p=>URL.revokeObjectURL(p.preview));
        savedState.current={photos:[],manualCover:false};
        setPhotos([]); setManualCover(false);
      }
      draftId.current=incoming.id;
      apply(incoming.fields);
      setDraftBanner("Details filled from your chat draft. Review them before publishing.");
      window.history.replaceState(null,"",window.location.pathname+window.location.search);
      if(form && restored){
        const state=savedState.current;
        void saveDraft({draftId:draftId.current,fields:cleanDraftFields(Object.fromEntries(new FormData(form))), photos:state.photos.map(({blob,id,score})=>({blob,id,score})),manualCover:state.manualCover,updatedAt:Date.now()}).catch(()=>{});
      }
    };
    setHydrated(false);
    void readDraft().catch(()=>null).then(draft=>{
      if(!current || !listingForm.current) return;
      if(draft){
        draftId.current=draft.draftId;
        apply(cleanDraftFields(draft.fields));
        const savedPhotos=draft.photos.slice(0,maxPhotoCount).map(p=>({...p,preview:URL.createObjectURL(p.blob)}));
        savedState.current={photos:savedPhotos,manualCover:draft.manualCover};
        setPhotos(savedPhotos);
        setManualCover(draft.manualCover);
        setDraftBanner("Draft restored from this browser.");
      }
      importLink();
      restored=true;
      setHydrated(true);
    });
    window.addEventListener("hashchange",importLink);
    return()=>{current=false;window.removeEventListener("hashchange",importLink);};
  },[authed,published]);

  useEffect(()=>{
    if(authed && hydrated && !published) persist();
    // Store immediately after photos are prepared or a different cover is chosen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[authed,hydrated,published,photos,manualCover]);


  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setWorking("Signing in…");
    setError("");
    try {
      const response = await fetch("/api/staff/session", {method:"POST", body:new FormData(event.currentTarget)});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setAuthed(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Couldn’t sign in.");
    } finally {
      setWorking("");
    }
  }

  async function signOut() {
    setError("");
    try {
      const response = await fetch("/api/staff/session", {method:"DELETE"});
      if (!response.ok) throw new Error();
      for (const p of photos) URL.revokeObjectURL(p.preview);
      setPhotos([]);
      setManualCover(false);
      setPublished(null);
      setDraftBanner("");
      draftId.current=undefined;
      void saveDraft(null).catch(()=>{});
      setAuthed(false);
    } catch {
      setError("Couldn’t sign out. Please try again.");
    }
  }

  async function pick(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const chosen = Array.from(input.files ?? []);
    if (!chosen.length) return;
    if (chosen.length + photos.length > maxPhotoCount) {
      input.value = "";
      setError(`Choose up to ${maxPhotoCount} photos total.`);
      return;
    }
    setError("");
    const added: Photo[] = [];
    let bad = 0;
    for (const [i, file] of chosen.entries()) {
      setWorking(`Preparing photo ${i+1} of ${chosen.length}…`);
      try { added.push(await prep(file)); } catch { bad++; }
    }
    // Keep the picker selection alive until all iOS file handles have been read.
    input.value = "";
    setPhotos(items => manualCover ? [...items, ...added] : [...items, ...added].sort((a,b) => b.score-a.score));
    setWorking("");
    if (bad) setError(`${bad} photo${bad === 1 ? "" : "s"} couldn’t open. Try selecting the originals individually.`);
  }

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hydrated || working || published) return;
    if (!photos.length) { setError("Choose at least one photo before publishing."); return; }
    const form = new FormData(event.currentTarget);
    photos.forEach((photo, index) => form.append("photos", photo.blob, `photo-${index+1}.${photo.blob.type === "image/jpeg" ? "jpg" : "webp"}`));
    setError("");
    setWorking("Publishing photos and listing…");
    try {
      const response = await fetch("/api/staff/publish", {method:"POST", body:form});
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || (response.status === 413 ? "Try fewer photos." : "Couldn’t confirm publication. Check Browse rentals before retrying."));
      if (typeof data.path !== "string" || !data.path.startsWith("/properties/")) throw new Error("No listing link returned.");
      setDraftBanner("");
      draftId.current=undefined;
      void saveDraft(null).catch(()=>{});
      setPublished(data);
      setManualCover(false);
      for (const p of photos) URL.revokeObjectURL(p.preview);
      setPhotos([]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Couldn’t confirm publication.");
    } finally {
      setWorking("");
    }
  }

  const feedback = <div role={error ? "alert" : "status"} aria-live="polite" className={error ? "mt-3 text-sm font-medium text-red-800" : "mt-3 text-sm"}>{error || working}</div>;

  if (!authed) return <div className={`${box} mt-6`}>
    {showGoogle && <GoogleStaffButton destination="upload" />}
    {showKey && <form onSubmit={signIn} className={showGoogle ? "mt-5 border-t pt-4" : undefined}>
    <label className="block text-sm font-semibold">Staff access key<input name="key" type="password" className={inputStyle} required autoComplete="current-password" spellCheck={false} autoCapitalize="none"/></label>
    <p className="mt-2 text-sm text-[#546255]">On this browser, you’ll stay signed in for up to 30 days.</p>
    <button disabled={Boolean(working)} className="btn-primary mt-4 min-h-11">Sign in</button>{feedback}
    </form>}
  </div>;

  if (published) return <div className={`${box} mt-6`}>
    <h2 className="text-2xl font-semibold">Listing published</h2>
    <p className="mt-2">Property code: {published.code}</p>
    <div className="mt-4 flex flex-wrap gap-3">
      <a href={published.path} className="btn-primary min-h-11">Open public listing</a>
      <button type="button" className="min-h-11 rounded-xl border px-4" onClick={() => setPublished(null)}>Add another</button>
    </div>
  </div>;

  return <form ref={listingForm} onChange={(event)=>{if(event.target instanceof HTMLInputElement && event.target.type==="file")return;persist();}} onSubmit={publish} className="mt-6 space-y-4">
    <div className="flex items-center justify-between"><a href="/staff/leads" className="text-sm underline">Open private lead inbox</a><button type="button" disabled={Boolean(working)} className="min-h-11 px-2 text-sm underline" onClick={signOut}>Sign out</button></div>
    {draftBanner && <p role="status" className="rounded-xl border border-[#c9cebc] bg-[#edf0e7] p-3 text-sm font-medium">{draftBanner}</p>}
    <section className={box}>
      <h2 className="text-xl font-semibold">1. Photos</h2>
      <p className="mt-1 text-sm text-[#546255]">Pick up to 12 at once. We suggest a clear cover; you can change it. Your draft and photos stay on this browser until you publish or sign out.</p>
      <label className="mt-3 flex min-h-12 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-[#557053] bg-[#edf0e7] px-4 text-sm font-bold">
        Choose photos <input className="sr-only" type="file" accept="image/*" multiple onChange={pick} disabled={!hydrated || Boolean(working)} aria-label="Choose photos" />
      </label>
      {photos.length > 0 && <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {photos.map((p, i) => <li key={p.id} className="overflow-hidden rounded-xl border border-[#deddd0]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.preview} alt={`Rental photo ${i+1}`} className="aspect-[4/3] w-full object-cover" />
          <div className="flex flex-wrap justify-between gap-x-2 px-2 text-xs">
            <button type="button" className="min-h-10 font-semibold" disabled={i === 0 || Boolean(working)} onClick={() => {setManualCover(true); setPhotos(items => [p, ...items.filter(a => a.id !== p.id).sort((a,b) => b.score-a.score)]);}}>{i === 0 ? "✓ Cover" : "Make cover"}</button>
            <button type="button" className="min-h-10 text-red-800" aria-label={`Remove photo ${i+1}`} disabled={Boolean(working)} onClick={() => {URL.revokeObjectURL(p.preview); setPhotos(items => items.filter(a => a.id !== p.id));}}>Remove</button>
          </div>
        </li>)}
      </ul>}
    </section>
    <section className={box}>
      <h2 className="text-xl font-semibold">2. Listing details</h2>
      <p className="mt-1 text-sm text-[#546255]">Use the neighbourhood and block only. Don’t enter the street address, unit number or map pin.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-semibold sm:col-span-2">Listing title<input className={inputStyle} name="title" placeholder="Fully furnished 1RK in Sushant Lok" required minLength={8} maxLength={95}/></label>
        <label className="text-sm font-semibold sm:col-span-2">Public area<input className={inputStyle} name="location" placeholder="Sushant Lok Phase 1, Block C" required minLength={4} maxLength={95}/></label>
        <label className="text-sm font-semibold">Rent per month (₹)<input className={inputStyle} inputMode="numeric" name="rent" pattern="[0-9]+" required /></label>
        <label className="text-sm font-semibold">Security deposit (₹)<input className={inputStyle} inputMode="numeric" name="deposit" pattern="[0-9]+" required /></label>
        <label className="text-sm font-semibold">Property type<select className={inputStyle} name="type">{["1RK","1BHK","2BHK","3BHK"].map(x => <option key={x}>{x}</option>)}</select></label>
        <label className="text-sm font-semibold">Furnishing<select className={inputStyle} name="furnishing">{["Fully Furnished","Semi-Furnished","Unfurnished"].map(x => <option key={x}>{x}</option>)}</select></label>
        <label className="text-sm font-semibold">Availability<select className={inputStyle} name="availability"><option>Available</option><option>Coming Soon</option></select></label>
        <label className="text-sm font-semibold">Bathrooms<input className={inputStyle} inputMode="numeric" name="bathrooms" defaultValue="1" pattern="[0-9]+" required /></label>
        <label className="text-sm font-semibold">Floor / lift<input className={inputStyle} name="floor / lift" placeholder="Second floor, no lift" maxLength={65} required /></label>
        <label className="text-sm font-semibold">Lock-in<input className={inputStyle} name="lock-in" placeholder="6 months" maxLength={45}/></label>
        <label className="text-sm font-semibold">Balcony<select className={inputStyle} name="balcony">{["Not confirmed","Yes","No"].map(x => <option key={x}>{x}</option>)}</select></label>
        <label className="text-sm font-semibold">Parking<select className={inputStyle} name="parking">{["Not confirmed","Yes","No"].map(x => <option key={x}>{x}</option>)}</select></label>
        <label className="text-sm font-semibold sm:col-span-2">Electricity<input className={inputStyle} name="electricity" placeholder="₹10 per unit, billed separately" maxLength={65}/></label>
        <label className="text-sm font-semibold sm:col-span-2">Amenities, separated by commas<input className={inputStyle} name="amenities" placeholder="AC, refrigerator, TV" maxLength={220}/></label>
      </div>
    </section>
    <section className={box}>
      <h2 className="text-xl font-semibold">3. Publish</h2>
      <p className="mt-1 text-sm text-[#546255]">This makes the listing and photos public. Check that none of the photos show private documents, faces, or an exact address.</p>
      <button disabled={!hydrated || Boolean(working)} className="btn-primary mt-4 min-h-12 w-full sm:w-auto">Publish listing</button>
      {feedback}
    </section>
  </form>;
}
