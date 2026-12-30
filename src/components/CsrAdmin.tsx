"use client";
import { useEffect, useState } from "react";
import CmsUpload from "./CmsUpload";
import type { Partner } from "./Partnership";
import "./csr-admin.css";

type Item = Partner & {active:boolean;sortOrder:number};
type Row={id:string;company:string;status:string;contact:string;area:string;createdAt:string};
type Detail=Row & {email:string;phone:string;budget:string|null;website:string;designation:string;message:string;notes:string;hasProposal:boolean;consentAt:string};
const statuses={NEW:"New",CONTACTED:"Contacted",IN_DISCUSSION:"In Discussion",APPROVED:"Approved",REJECTED:"Rejected"};
const options=Object.entries(statuses).map(([k,v])=><option key={k} value={k}>{v}</option>);
const date=(v:string)=>new Date(v).toLocaleString("en-IN");
const initial:Item={id:"",name:"",description:"",websiteUrl:"",logoUrl:"",areas:[],featured:false,project:"",impact:"",active:false,sortOrder:0};

async function request(url:string,init:RequestInit={}) {
  const r=await fetch("/api/"+url,{cache:"no-store",...init});
  const data=await r.json().catch(()=>null);
  if(!r.ok || !data)throw new Error(data?.error||"Unable to load this section. Try again.");
  return data;
}
function json(method:string,data:object) {
  return {method,headers:{"Content-Type":"application/json"},body:JSON.stringify(data)};
}
const problem=(e:unknown)=>e instanceof Error?e.message:"Please try again.";

function Partners() {
  const [rows,setRows]=useState<Item[]|null>(null);
  const [areas,setAreas]=useState<string[]>([]);
  const [edit,setEdit]=useState<Item|null>(null);
  const [busy,setBusy]=useState(false);
  const [info,setInfo]=useState("");
  const [revision,setRevision]=useState(0);
  const base="admin/csr-partners";
  useEffect(()=>{
    const c=new AbortController();
    Promise.all([request(base,{signal:c.signal}),request("public/about",{signal:c.signal})]).then(([list,settings])=>{
      if(!c.signal.aborted){setRows(list);setAreas(settings.areas)}
    }).catch(e=>{if(!c.signal.aborted)setInfo(problem(e))});
    return ()=>c.abort();
  },[revision]);
  async function save(item:Item,remove=false) {
    if(remove&&!confirm("Remove this partner from the website?"))return;
    setBusy(true);setInfo("");
    try {
      await request(base+(item.id?"/"+item.id:""),remove?{method:"DELETE"}:json(item.id?"PUT":"POST",item));
      setEdit(null);setInfo(remove?"Partner removed.":"Partner saved.");setRevision(r=>r+1);
    }catch(e){setInfo(problem(e))}finally{setBusy(false)}
  }
  return <>
    <div className="cms-toolbar"><p>Only published partners appear on the website. Enquiries stay separate.</p>
      <button className="button-primary" disabled={busy||!!edit||!rows} onClick={()=>{setEdit(initial);setInfo("")}}>Add partner</button></div>
    {info&&<p role="status">{info}</p>}
    {edit && <form className="cms-form" onSubmit={e=>{e.preventDefault();void save(edit)}}>
      <fieldset disabled={busy} className="cms-form-grid">
        <label>Organisation name<input required minLength={2} maxLength={180} value={edit.name} onChange={e=>setEdit({...edit,name:e.target.value})}/></label>
        <label>Official website (optional)<input type="url" value={edit.websiteUrl??""} onChange={e=>setEdit({...edit,websiteUrl:e.target.value})}/></label>
        <label>Description<textarea required={edit.active} maxLength={1200} value={edit.description} onChange={e=>setEdit({...edit,description:e.target.value})}/></label>
        <label>Supported project (optional)<textarea maxLength={600} value={edit.project??""} onChange={e=>setEdit({...edit,project:e.target.value})}/></label>
        <label>Verified impact statistics (optional)<input maxLength={400} value={edit.impact??""} onChange={e=>setEdit({...edit,impact:e.target.value})}/></label>
        <label>Display order<input type="number" min={0} value={edit.sortOrder} onChange={e=>setEdit({...edit,sortOrder:Number(e.target.value)})}/></label>
        <CmsUpload purpose="logo" title={edit.name} value={edit.logoUrl??""} disabled={busy} onBusy={setBusy} onChange={logoUrl=>setEdit({...edit,logoUrl})}/>
        <fieldset><legend>Impact areas</legend>{areas.map(area=><label key={area} className="cms-tick"><input type="checkbox" checked={edit.areas.includes(area)}
          onChange={e=>setEdit({...edit,areas:e.target.checked?[...edit.areas,area]:edit.areas.filter(a=>a!==area)})}/>{area}</label>)}</fieldset>
        <label className="cms-tick"><input type="checkbox" checked={edit.featured} onChange={e=>setEdit({...edit,featured:e.target.checked})}/>Featured</label>
        <label className="cms-tick"><input type="checkbox" checked={edit.active} onChange={e=>setEdit({...edit,active:e.target.checked})}/>Publish on Our CSR Partners</label>
      </fieldset>
      <div className="cms-actions"><button className="button-primary" disabled={busy}>Save partner</button>
      <button type="button" disabled={busy} onClick={()=>setEdit(null)}>Cancel</button></div>
    </form>}
    {!rows ? !info?<p>Loading partners…</p>:<button className="cms-button" onClick={()=>setRevision(n=>n+1)}>Retry</button> : !rows.length?<p>No CSR partners added.</p>:
      <div className="table-wrap"><table><thead><tr><th>Partner</th><th>Visibility</th><th>Order</th><th>Actions</th></tr></thead>
        <tbody>{rows.map(p=><tr key={p.id}><td>{p.name}{p.featured?" ★":""}</td><td>{p.active?"Published":"Draft"}</td><td>{p.sortOrder}</td><td>
          <div className="cms-row-actions"><button disabled={busy} onClick={()=>{setEdit(p);setInfo("")}}>Edit</button>
          <button className="danger" disabled={busy} onClick={()=>save(p,true)}>Delete</button></div></td></tr>)}</tbody></table></div>}
  </>;
}

function Enquiries() {
  const [rows,setRows]=useState<{items:Row[];more:boolean}|null>(null);
  const [entry,setEntry]=useState<Detail|null>(null);
  const [query,setQuery]=useState({company:"",status:"",page:1});
  const [revision,setRevision]=useState(0);
  const [busy,setBusy]=useState(false);
  const [info,setInfo]=useState("");
  const base="admin/csr-enquiries";
  useEffect(()=>{
    const c=new AbortController();
    const timer=setTimeout(()=>{
      const search=new URLSearchParams({...query,page:String(query.page)});
      request(base+"?"+search,{signal:c.signal}).then(data=>{if(!c.signal.aborted)setRows(data)})
        .catch(e=>{if(!c.signal.aborted)setInfo(problem(e))});
    },240);
    return ()=>{c.abort();clearTimeout(timer)};
  },[query,revision]);
  function filter(next:Partial<typeof query>){setRows(null);setInfo("");setQuery({...query,page:1,...next})}
  async function open(id:string){
    setBusy(true);setInfo("");
    try{setEntry(await request(base+"/"+id))}catch(e){setInfo(problem(e))}finally{setBusy(false)}
  }
  async function save(){
    if(!entry)return;
    setBusy(true);
    try {
      await request(base+"/"+entry.id,json("PATCH",{notes:entry.notes,status:entry.status}));
      setInfo("Saved privately. This does not create a public partner.");setRevision(n=>n+1);
    }catch(e){setInfo(problem(e))}finally{setBusy(false)}
  }
  return <>
    {info&&<p role="status">{info}</p>}
    {entry?<div className="cms-form">
      <div className="cms-toolbar"><h2>{entry.company}</h2><button className="cms-button" disabled={busy} onClick={()=>{setEntry(null);setInfo("")}}>Back to enquiries</button></div>
      <p>{entry.contact} · {entry.designation}</p>
      <p><a href={"mailto:"+entry.email}>{entry.email}</a> · {entry.phone}</p>
      <a href={entry.website} target="_blank" rel="noreferrer">{entry.website}</a>
      <p>Received {date(entry.createdAt)} · Consent recorded {date(entry.consentAt)}</p>
      <p>{entry.area} · {entry.budget || "No budget specified"}</p>
      <blockquote>{entry.message}</blockquote>
      {entry.hasProposal&&<a href={"/api/"+base+"/"+entry.id+"?proposal=1"} download>Download proposal PDF</a>}
      <label>Status<select value={entry.status} onChange={e=>setEntry({...entry,status:e.target.value})}>{options}</select></label>
      <label>Internal notes<textarea rows={6} maxLength={10000} value={entry.notes} onChange={e=>setEntry({...entry,notes:e.target.value})}/></label>
      <button className="button-primary" disabled={busy} onClick={save}>{busy?"Saving…":"Save changes"}</button>
    </div>:<>
      <div className="cms-form cms-form-grid">
        <label>Search by company<input type="search" value={query.company} onChange={e=>filter({company:e.target.value})}/></label>
        <label>Filter by status<select value={query.status} onChange={e=>filter({status:e.target.value})}><option value="">All statuses</option>{options}</select></label>
      </div>
      {!rows ? info?<button className="cms-button" onClick={()=>filter({})}>Retry</button>:<p>Loading enquiries…</p>: !rows.items.length?<p>No matching enquiries.</p>:<>
        <div className="table-wrap"><table><thead><tr><th>Company</th><th>Contact</th><th>Received</th><th>Status</th><th>Details</th></tr></thead>
          <tbody>{rows.items.map(r=><tr key={r.id}><td>{r.company}</td><td>{r.contact}</td><td>{date(r.createdAt)}</td><td>{statuses[r.status as keyof typeof statuses]}</td>
            <td><button className="cms-button" disabled={busy} onClick={()=>open(r.id)}>Open</button></td></tr>)}</tbody>
        </table></div>
        <div className="cms-actions"><button disabled={query.page===1} onClick={()=>filter({page:query.page-1})}>Previous</button>Page {query.page}
          <button disabled={!rows.more} onClick={()=>filter({page:query.page+1})}>Next</button></div>
      </>}
    </>}
  </>;
}
export default function CsrAdmin({inbox}:{inbox:boolean}){
  return <><div className="dashboard-heading"><div><p className="eyebrow">{inbox?"Private inbox":"CMS"}</p><h1>{inbox?"CSR enquiries":"CSR partners"}</h1></div></div>
    <div className="dashboard-table-card csr-admin">{inbox?<Enquiries/>:<Partners/>}</div></>;
}
