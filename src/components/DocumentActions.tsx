"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Download, X, ZoomIn, ZoomOut } from "lucide-react";
import Image from "next/image";
import "./about.css";

export default function DocumentActions({url,title}:{url:string;title:string}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [page,setPage] = useState(0);
  const [zoom,setZoom] = useState(false);
  const [view,setView] = useState<{src:string;pages:number;number:number}|null>(null);
  const [failed,setFailed] = useState(false);
  const [retry,setRetry] = useState(0);
  useEffect(()=>{
    if (!page) return;
    const abort = new AbortController();
    let src = "";
    fetch(url+"?page="+page,{signal:abort.signal}).then(async r=>{
      if (!r.ok || !r.headers.get("content-type")?.startsWith("image/")) throw Error();
      const blob=await r.blob();
      if (abort.signal.aborted) return;
      src=URL.createObjectURL(blob);
      setView({src,pages:Number(r.headers.get("x-page-count"))||1,number:page});
    }).catch(()=>{if(!abort.signal.aborted)setFailed(true)});
    return ()=>{abort.abort();if(src) URL.revokeObjectURL(src)};
  },[page,url,retry]);
  function show(next:number){setPage(next);setFailed(false);setZoom(false);setView(null)}
  const download=<a href={url+"?download=1"} download aria-label={"Download PDF of "+title}><Download size={16}/>Download PDF</a>;
  return <div className="doc-actions">
    <button type="button" aria-label={"View Document — "+title} onClick={()=>{show(1);dialog.current?.showModal()}}>View Document <ArrowUpRight size={17}/></button>
    {download}
    <dialog ref={dialog} className="doc-dialog" aria-label={title}
      onClose={()=>show(0)} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}
      onKeyDown={e=>{if(e.key==="ArrowRight" && view && page<view.pages)show(page+1);if(e.key==="ArrowLeft"&&page>1)show(page-1)}}>
      <div className="doc-head"><strong>{title}</strong>
        <button type="button" aria-label="Close preview" onClick={()=>dialog.current?.close()}><X/></button>
      </div>
      <div className="doc-canvas" key={page} tabIndex={0}>
        {failed ? <p role="alert">Preview unavailable. <button onClick={()=>{setFailed(false);setRetry(n=>n+1)}}>Try again</button></p> :
          view && view.number === page ?
          <Image unoptimized src={view.src} alt={title+" — page "+page} width={1580} height={2180} className={zoom?"enlarged":""} loading="eager"/> :
          <p role="status">Loading preview…</p>}
      </div>
      <div className="doc-foot">
        <div><button type="button" aria-label="Previous page" disabled={page<=1} onClick={()=>show(page-1)}><ChevronLeft/></button>
          <span aria-live="polite">{page} / {view?.pages ?? "…"}</span>
          <button type="button" aria-label="Next page" disabled={!view||page>=view.pages} onClick={()=>show(page+1)}><ChevronRight/></button>
          <button type="button" aria-label={zoom?"Fit page":"Zoom in"} onClick={()=>setZoom(!zoom)}>{zoom?<ZoomOut/>:<ZoomIn/>}</button>
        </div>{download}
      </div>
    </dialog>
  </div>;
}
