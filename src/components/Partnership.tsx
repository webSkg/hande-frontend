"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, CheckCircle, FileUp, Handshake, ShieldCheck } from "lucide-react";
import "./about.css";

export type Partner = {
  id:string; name:string; logoUrl:string|null; websiteUrl:string|null; description:string;
  areas:string[]; project:string|null; impact:string|null; featured:boolean;
};
type Options = { areas:string[]; budgets:string[] };
const tabs = ["Become a CSR Partner","Our CSR Partners"];

export default function Partnership(props:Options) {
  const id = useId();
  const buttons = useRef<(HTMLButtonElement|null)[]>([]);
  const [index,setIndex] = useState(0);
  const [partners,setPartners] = useState<Partner[]|null>(null);
  const [failed,setFailed] = useState(false);
  const pending = useRef(false);
  async function load(){
    if (pending.current || partners) return;
    pending.current=true;setFailed(false);
    try {
      const r=await fetch("/api/public/csr-partners");
      if (!r.ok) throw Error();
      setPartners(await r.json());
    } catch {setFailed(true)} finally {pending.current=false}
  }
  function select(i:number){setIndex(i);buttons.current[i]?.focus();if(i===1) void load()}
  return <div className="csr">
    <div className="csr-tabs" role="tablist" aria-label="CSR partnership" onKeyDown={e=>{
      if(["ArrowLeft","ArrowRight","Home","End"].includes(e.key)){
        e.preventDefault();select(e.key==="Home"?0:e.key==="End"?1:1-index);
      }
    }}>
      {tabs.map((tab,i)=><button key={tab} role="tab" type="button" id={id+"tab"+i} aria-controls={id+i} aria-selected={index===i} tabIndex={index===i?0:-1}
        ref={el=>{buttons.current[i]=el}} onClick={()=>select(i)}>{tab}</button>)}
    </div>
    <div role="tabpanel" id={id+"0"} aria-labelledby={id+"tab0"} hidden={index!==0}><Enquiry {...props}/></div>
    <div role="tabpanel" id={id+"1"} aria-labelledby={id+"tab1"} hidden={index!==1}>
      {failed ? <p className="hemt-empty" role="alert">Partners could not be loaded. <button onClick={load}>Try again</button></p> :
        !partners ? <p role="status">Loading partners…</p> : !partners.length ?
        <div className="hemt-empty"><Handshake size={40}/><h3>Start a partnership with HEMT</h3>
          <p>We have no public partner profiles yet. Tell us which communities your company would like to support.</p>
          <button className="button-main" onClick={()=>select(0)}>Become a CSR Partner <ArrowRight size={17}/></button></div> :
        <div className="partner-grid">{partners.map(p=>{
          const card=<>{p.logoUrl&&<Image src={p.logoUrl} loading="lazy" width={240} height={104} unoptimized alt={p.name+" logo"}/>}
            <h3>{p.name} {p.websiteUrl&&<ArrowUpRight size={18}/>}</h3><small>{p.areas.join(" · ")}</small>
            <p>{p.description}</p>{p.project&&<p><b>Project</b> {p.project}</p>}{p.impact&&<strong>{p.impact}</strong>}</>;
          return <article key={p.id} className={p.featured?"is-featured":""}>{p.websiteUrl?<a href={p.websiteUrl} target="_blank" rel="noopener noreferrer">{card}</a>:card}</article>;
        })}</div>}
    </div>
  </div>;
}

function Enquiry({areas,budgets}:Options) {
  const [busy,setBusy]=useState(false);
  const [sent,setSent]=useState(false);
  const [error,setError]=useState("");
  const confirmation = useRef<HTMLDivElement>(null);
  const inputs=[
    ["company","Company / Organization Name","text","organization"],
    ["website","Company Website","url","url"],
    ["contact","Contact Person Name","text","name"],
    ["designation","Designation","text","organization-title"],
    ["email","Official Email Address","email","email"],
    ["phone","Contact Number","tel","tel"],
  ];
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(busy)return;
    const form=e.currentTarget, body=new FormData(form);
    function invalid(key:string,msg:string){
      const el=form.elements.namedItem(key) as HTMLInputElement|null;
      el?.setCustomValidity(msg);el?.reportValidity();el?.focus();setError(msg);
    }
    for (const [key,label] of inputs) {
      if(String(body.get(key)).trim().length<2)return invalid(key,"Please enter "+label.toLowerCase()+".");
    }
    const phone=String(body.get("phone"));
    if(!/^\+?[\d ()-]+$/.test(phone)||!/^\d{10,15}$/.test(phone.replace(/\D/g,"")))return invalid("phone","Enter a contact number with 10–15 digits.");
    let site:URL;
    try {site = new URL(String(body.get("website")))}
    catch {return invalid("website","Enter the full website address, including https://.")}
    if(!/^https?:$/.test(site.protocol)||!site.hostname.includes(".")||site.username||site.password)return invalid("website","Use the full website address, including https://.");
    if(String(body.get("message")).trim().length<10)return invalid("message","Please write at least ten characters.");
    const file=body.get("proposal");
    if(file instanceof File && file.name && (!file.size ||file.size>10485760||file.type!=="application/pdf"||!/\.pdf$/i.test(file.name)))return invalid("proposal","Choose a PDF up to 10 MB.");
    setBusy(true);setError("");
    try {
      const r=await fetch("/api/csr-enquiries",{method:"POST",body});
      const data=await r.json().catch(()=>null);
      if(!r.ok||!data?.received) {
        const msg=data?.error||"Unable to save your enquiry. Please try again.";
        if(data?.field)invalid(data.field,msg);else setError(msg);
        return;
      }
      form.reset();setSent(true);
      requestAnimationFrame(()=>confirmation.current?.focus());
    } catch {setError("Unable to connect. Your details are still here. Please retry.")}
    finally {setBusy(false)}
  }
  if(sent)return <div className="hemt-empty" ref={confirmation} tabIndex={-1} role="status"><CheckCircle size={38}/><h3>Thank you for reaching out.</h3>
    <p>HEMT has received your proposal. Our team will review it and follow up using the contact details you shared.</p>
    <button className="button-main" onClick={()=>setSent(false)}>Send another enquiry</button></div>;
  return <div className="csr-panel">
    <aside><Handshake size={38}/><h3>Tell us about your CSR plans.</h3>
      <p>Share your priorities, the communities you hope to reach and how you would like to measure progress.</p>
      <div><ShieldCheck size={21}/> <span>Only authorised HEMT administrators can read your enquiry and proposal.</span></div>
    </aside>
    <form onSubmit={submit} onInput={e=>{(e.target as HTMLInputElement).setCustomValidity("");setError("")}}>
      <input type="text" name="fax" className="sr-only" aria-hidden="true" autoComplete="off" tabIndex={-1}/>
      {inputs.map(([key,label,type,auto])=><label key={key}>{label}
        <input name={key} type={type} required minLength={2} autoComplete={auto}
          maxLength={key==="phone"?24:key==="website"?2048:key==="email"?254:key==="company"?180:120}
          placeholder={key==="website"?"https://":undefined}/></label>)}
      <label>CSR Budget Range (optional)<select name="budget"><option value="">Select a range</option>{budgets.map(b=><option key={b}>{b}</option>)}</select></label>
      <label>Area of Interest<select name="area" required><option value="">Select an area</option>{areas.map(a=><option key={a}>{a}</option>)}</select></label>
      <label className="wide">Message / Partnership Proposal<textarea name="message" required minLength={10} maxLength={5000} rows={4}/></label>
      <label className="wide upload-label"><span><FileUp size={17}/> Company profile or proposal (optional PDF, up to 10 MB)</span>
        <input type="file" name="proposal" accept="application/pdf,.pdf"/></label>
      <label className="wide consent"><input type="checkbox" name="consent" value="yes" required/>
        <span>I agree to HEMT using my details to review and respond to this enquiry under its <Link href="/resources/privacy-policy" target="_blank">privacy policy</Link>.</span></label>
      {error && <p className="wide" role="alert">{error}</p>}
      <button className="wide" type="submit" disabled={busy}>{busy?"Sending…":"Become a CSR Partner"} <ArrowRight size={18}/></button>
    </form>
  </div>;
}
