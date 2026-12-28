import PageHero from "@/components/PageHero";
import { getSiteData } from "@/lib/site-data";

export default async function DocumentsPage() {
  const documents = (await getSiteData<{ id: string; title: string; excerpt: string | null; documentUrl: string | null }>("documents")) ?? [];

  return (
    <main>
      <PageHero eyebrow="Documents" title="HEMT documents and disclosures." description="Access supporting documents shared by Health and Educational Management Trust." />
      <section className="content-section">
        {documents.length ? (
          <div className="card-grid">
            {documents.map((document) => {
              const isImage = /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(document.documentUrl || "");
              return (
                <article className="content-card document-card" key={document.id}>
                  {isImage && <a className="document-preview" href={document.documentUrl!} target="_blank" rel="noreferrer" aria-label={`Open ${document.title}`}><img loading="lazy" decoding="async" src={document.documentUrl!} alt={document.title} /></a>}
                  <h2>{document.title}</h2>
                  {document.excerpt && <p>{document.excerpt}</p>}
                  <a className="button-primary document-open" href={document.documentUrl!} target="_blank" rel="noreferrer">{isImage ? "View document" : "Open document"} ↗</a>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="gallery-empty"><h2>Documents coming soon</h2><p>Published supporting documents will appear here.</p></div>
        )}
      </section>
    </main>
  );
}
