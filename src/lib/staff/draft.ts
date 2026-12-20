const limits = {
  title:95, location:95, rent:9, deposit:9, type:7, furnishing:30, availability:20, bathrooms:8,
  "floor / lift":65, "lock-in":45, balcony:16, parking:16, electricity:65, amenities:220,
} as const;

export type DraftFields = Partial<Record<keyof typeof limits,string>>;
export type SavedPhoto = {blob:Blob;id:string;score:number};
export type SavedDraft = {draftId?:string;fields:DraftFields;photos:SavedPhoto[];manualCover:boolean;updatedAt:number};

const enums: Partial<Record<keyof typeof limits,readonly string[]>> = {
  type:["1RK","1BHK","2BHK","3BHK"], furnishing:["Fully Furnished","Semi-Furnished","Unfurnished"],
  availability:["Available","Coming Soon"], balcony:["Yes","No","Not confirmed"], parking:["Yes","No","Not confirmed"],
};

export function cleanDraftFields(value:unknown, forLink=false):DraftFields {
  if (!value || typeof value!=="object" || Array.isArray(value)) return {};
  const fields=value as Record<string,unknown>;
  const result:DraftFields={};
  for(const k of Object.keys(limits) as Array<keyof typeof limits>){
    const v=fields[k];
    if(typeof v!=="string" || v.length>limits[k] || /[\u0000-\u001f]/.test(v) || (enums[k]&&!enums[k]?.includes(v))) continue;
    if(forLink && ["rent","deposit","bathrooms"].includes(k) && !/^\d+$/.test(v)) continue;
    result[k]=v;
  }
  return result;
}

export function decodeDraftLink(hash:string):{id:string; fields:DraftFields} | null {
  if(!hash.startsWith("#draft=")) return null;
  const input=hash.slice(7);
  if(!/^[A-Za-z0-9_-]{16,2100}$/.test(input)) return null;
  try {
    const raw=atob(input.replaceAll("-","+").replaceAll("_","/"));
    const json=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(Uint8Array.from(raw,c=>c.charCodeAt(0))));
    if(json?.version!==1 || typeof json.id!=="string" || !/^[a-z0-9-]{5,65}$/.test(json.id)) return null;
    const fields=cleanDraftFields(json.fields,true);
    return Object.keys(fields).length ? {id:json.id,fields} : null;
  } catch {return null;}
}

const database = () => new Promise<IDBDatabase>((resolve,reject)=>{
  const req=indexedDB.open("rc-staff-uploader",1);
  req.onupgradeneeded=()=>req.result.createObjectStore("drafts");
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error);
  req.onblocked=()=>reject(new Error("Draft storage is busy."));
});

export async function readDraft():Promise<SavedDraft|null>{
  const db=await database();
  try {
    return await new Promise((resolve,reject)=>{
      const req=db.transaction("drafts").objectStore("drafts").get("current");
      req.onsuccess=()=>{
        const val=req.result as SavedDraft|undefined;
        resolve(val && Date.now()-val.updatedAt<7*24*60*60*1000 ? val : null);
      };
      req.onerror=()=>reject(req.error);
    });
  } finally {db.close();}
}
export async function saveDraft(draft:SavedDraft|null){
  const db=await database();
  try {
    await new Promise<void>((resolve,reject)=>{
      const tx=db.transaction("drafts","readwrite");
      const store=tx.objectStore("drafts");
      if(draft) store.put(draft,"current"); else store.delete("current");
      tx.oncomplete=()=>resolve();
      tx.onerror=()=>reject(tx.error);
      tx.onabort=()=>reject(tx.error);
    });
  } finally {db.close();}
}
