import { FileText } from "lucide-react";
import Image from "next/image";
import { getSiteData } from "@/lib/site-data";
import DocumentActions from "./DocumentActions";
import "./about.css";

type Document = { id:string; title:string; excerpt:string|null; category:string; documentUrl:string; featuredImage:string|null; updatedAt:string };

export default async function DocumentShowcase() {
  const documents = await getSiteData<Document>("documents");
  if (!documents) return <p className="hemt-empty" role="alert">Documents could not be loaded. Please refresh to retry.</p>;
  if (!documents.length) return <p className="hemt-empty">There are no published documents yet.</p>;
  return <div className="official-grid">
    {documents.map(doc => <article key={doc.id} className="official-card">
      <div className="official-frame">
        <Image unoptimized loading="lazy" width={440} height={610}
          src={doc.featuredImage || doc.documentUrl + "?thumbnail=1&v=" + encodeURIComponent(doc.updatedAt)}
          alt={doc.title + " preview"} />
        <span><FileText size={16} aria-hidden/>PDF</span>
      </div>
      <div className="official-text">
        <p className="about-kicker">{doc.category}</p>
        <h3>{doc.title}</h3>
        {doc.excerpt && <p>{doc.excerpt}</p>}
        <DocumentActions url={doc.documentUrl} title={doc.title}/>
      </div>
    </article>)}
  </div>;
}
