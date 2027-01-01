"use client";
import { useState } from "react";
import CmsPreview from "./CmsPreview";

type Props = {
  purpose:"thumbnail"|"document"|"logo"|"profile"|"resource"|"poster";
  value:string; title:string; disabled:boolean;
  onBusy:(v:boolean)=>void; onChange:(url:string)=>void;
};
export default function CmsUpload({purpose,value,title,disabled,onBusy,onChange}:Props) {
  const [message,setMessage]=useState("");
  async function choose(file:File) {
    if (!file.size || file.size>10485760) {setMessage("Choose a file up to 10 MB.");return}
    onBusy(true);setMessage("Uploading…");
    try {
      const data=new FormData();data.set("file",file);data.set("purpose",purpose);data.set("altText",title);
      const r=await fetch("/api/admin/media/upload-public",{method:"POST",body:data});
      const body=await r.json();
      if (!r.ok || !body?.media?.secureUrl) {setMessage(body.error||"Upload failed.");return}
      onChange(body.media.secureUrl);
      setMessage("Uploaded. Save to apply this change.");
    }catch{setMessage("Upload failed. Try again.")}finally{onBusy(false)}
  }
  return <div className="cms-asset">
    <label>{value?"Replace":"Upload"} {purpose==="document"?"PDF":purpose==="profile"?"photo":purpose} · 10 MB max
      <input type="file" disabled={disabled} accept={purpose==="document"?"application/pdf":purpose==="resource"?"application/pdf,image/webp,image/jpeg,image/png":"image/webp,image/jpeg,image/png"}
        onChange={e=>{const file=e.target.files?.[0];e.target.value="";if(file)void choose(file)}}/>
    </label>
    {value && purpose!=="document" && purpose!=="resource" && purpose!=="poster" && <CmsPreview src={value} alt={title+" preview"} width={128} height={82}/>}
    {value && <button type="button" disabled={disabled} onClick={()=>{onChange("");setMessage("")}}>Remove {purpose}</button>}
    <small role="status">{message}</small>
  </div>;
}
