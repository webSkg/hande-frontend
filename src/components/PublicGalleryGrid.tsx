"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Expand, SlidersHorizontal, X } from "lucide-react";

import { fetchGalleryPage, filterSinglePage, type GalleryItem, type GalleryPageData } from "@/lib/gallery";
import { responsiveImage } from "@/lib/responsive-image";

function displayTitle(value: string) {
  const text = value.trim();
  if (text !== text.toUpperCase()) return text;
  return text.toLowerCase().replace(/^.|\bhemt\b|\bcsr\b/g, match => match.toUpperCase());
}

function altText(item: GalleryItem) {
  const alt = item.altText?.trim();
  return alt && !/\.(jpe?g|webp|png|gif|heic)$/i.test(alt)
    ? alt : item.title || item.galleryTitle;
}

function GalleryPhoto({item, full = false, eager = false}: {item: GalleryItem; full?: boolean; eager?: boolean}) {
  const src = full ? item.url : item.thumbnailUrl || item.url;
  const sizes = full ? "95vw" : "(max-width:600px) 94vw, (max-width:900px) 46vw, (max-width:1250px) 30vw, 385px";
  // CMS images are delivered directly from Cloudinary or the local uploads route.
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...responsiveImage(src, sizes, full)} alt={altText(item)}
    loading={full || eager ? "eager" : "lazy"} decoding="async"/>;
}

export default function PublicGalleryGrid({initial}: {initial: GalleryPageData}) {
  const [gallery, setGallery] = useState(initial);
  const [selectedCause, setSelectedCause] = useState("all");
  const [selected, setSelected] = useState<GalleryItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const galleryTop = useRef<HTMLDivElement>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const viewerBatch = useRef<GalleryItem[]>([]);
  const { page: currentPage, pages, items: visible, total, photoTotal, causes } = gallery;

  const albums = new Map<string, GalleryItem[]>();
  for (const item of visible) {
    const title = displayTitle(item.galleryTitle) || "HEMT";
    if (!albums.has(title)) albums.set(title, []);
    albums.get(title)!.push(item);
  }

  async function changePage(page: number, cause = selectedCause) {
    if (loading) return;
    setError(false);
    setLoading(true);
    try {
      const next = initial.pages === 1 ? filterSinglePage(initial, cause)
        : page === 1 && cause === "all" ? initial : await fetchGalleryPage(page, cause);
      setSelectedCause(cause);
      setGallery(next);
      viewerBatch.current = [];
      if (cause === selectedCause) galleryTop.current?.scrollIntoView({block:"start", behavior:"instant"});
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  async function step(direction: number) {
    if (!selected || loading || photoTotal < 2) return;
    const number = (selected.photoNumber - 1 + direction + photoTotal) % photoTotal + 1;
    const matches = (item: GalleryItem) => item.type !== "VIDEO" && item.photoNumber === number;
    const cached = visible.find(matches) || viewerBatch.current.find(matches);
    setError(false);
    if (cached) {
      setSelected(cached);
      return;
    }
    // Fetch one photo-only batch at a boundary, leaving the grid and its scroll position intact.
    setLoading(true);
    try {
      const batch = await fetchGalleryPage(Math.ceil(number / gallery.limit), selectedCause, true);
      if (!viewer.current?.open) return;
      const next = batch.items.find(matches);
      if (!next) throw new Error("Photo unavailable");
      viewerBatch.current = batch.items;
      setSelected(next);
    } catch {
      if (viewer.current?.open) setError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="albums" ref={galleryTop} aria-busy={loading}>
      <div className="album-tools">
        <span aria-live="polite">{loading ? "Loading…" : total + (photoTotal === total ? (total === 1 ? " photo" : " photos") : " items")}</span>
        {causes.some(cause => cause.title) && <label>
          <SlidersHorizontal size={16} aria-hidden/>
          <select aria-label="Filter by cause" value={selectedCause} disabled={loading}
            onChange={e => changePage(1, e.target.value)}>
            <option value="all">All causes</option>
            {causes.map(cause => <option key={cause.id} value={cause.id}>{cause.title || "Other activities"}</option>)}
          </select>
        </label>}
      </div>
      {error && !selected && <p role="alert">Could not load that page. Please try again.</p>}
      {total === 0 && <p role="status">No photos or videos found.</p>}

      {Array.from(albums, ([title, group]) => (
        <section className="album" key={title}>
          <h2>{title}</h2>
          <div className="album-grid">
            {group.map((item, i) => (
              <figure key={item.id}>
                {item.type === "VIDEO" ? (
                  <video src={item.url} controls playsInline poster={item.thumbnailUrl || undefined} preload={item.thumbnailUrl ? "none" : "metadata"} aria-label={altText(item)}/>
                ) : (
                  <button type="button" className="album-photo" aria-label={"View " + title + " photo " + (i + 1)}
                    disabled={loading} onClick={() => {setError(false); setSelected(item); viewer.current?.showModal()}}>
                    <GalleryPhoto item={item} eager={item === visible[0]}/>
                    <span><Expand size={16} aria-hidden/></span>
                  </button>
                )}
                {item.title && displayTitle(item.title) !== title && <figcaption>{displayTitle(item.title)}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      ))}

      {pages > 1 && <nav className="album-pages" aria-label="Gallery pages">
        <button type="button" disabled={loading || currentPage === 1} onClick={() => changePage(currentPage - 1)} aria-label="Previous page"><ArrowLeft size={18}/></button>
        <label>Page <select disabled={loading} value={currentPage} onChange={e => changePage(Number(e.target.value))}>
          {Array.from({length: pages}, (_, i) => <option key={i} value={i+1}>{i+1}</option>)}
        </select> of {pages}</label>
        <button type="button" disabled={loading || currentPage === pages} onClick={() => changePage(currentPage + 1)} aria-label="Next page"><ArrowRight size={18}/></button>
      </nav>}

      <dialog className="album-viewer" ref={viewer} aria-label="Gallery photo"
        onClose={() => {setSelected(null); setError(false)}} onClick={e => {if (e.target === e.currentTarget) viewer.current?.close()}}
        onKeyDown={e => {
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}>
        <button type="button" className="album-close" aria-label="Close photo" onClick={() => viewer.current?.close()}><X size={23}/></button>
        {selected && <>
          <GalleryPhoto key={selected.id} item={selected} full/>
          <div className="album-caption">
            <div aria-live="polite">
              {error && <p role="alert">Could not load the photo. Please try again.</p>}
              <strong>{displayTitle(selected.title || selected.galleryTitle)}</strong>
              {selected.causeTitle && <span> · {selected.causeTitle}</span>}
              {selected.galleryDescription && <p>{selected.galleryDescription}</p>}
            </div>
            {photoTotal > 1 && <div className="album-navigation">
              <button type="button" disabled={loading} onClick={() => step(-1)} aria-label="Previous photo"><ArrowLeft size={21}/></button>
              <span>{loading ? "…" : selected.photoNumber} / {photoTotal}</span>
              <button type="button" disabled={loading} onClick={() => step(1)} aria-label="Next photo"><ArrowRight size={21}/></button>
            </div>}
          </div>
        </>}
      </dialog>
    </div>
  );
}
