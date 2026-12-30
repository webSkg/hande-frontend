import "./gallery.css";
import PublicGalleryGrid from "@/components/PublicGalleryGrid";
import { getGalleryPage } from "@/lib/site-data";

export default async function GalleryPage() {
  const gallery = await getGalleryPage();
  const loadFailed = gallery === null;

  return (
    <main className="photo-gallery">
      <p className="gallery-label">Gallery</p>
      <h1>HEMT <em>in action</em></h1>
      {gallery && gallery.items.length > 0 ? (
        <PublicGalleryGrid initial={gallery} />
      ) : (
        <p className="gallery-empty" role={loadFailed ? "alert" : "status"}>
          {loadFailed ? "The gallery could not be loaded. Please refresh the page." : "No photos or videos have been published yet."}
        </p>
      )}
    </main>
  );
}
