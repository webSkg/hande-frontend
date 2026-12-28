import PageHero from "@/components/PageHero";
import PublicGalleryGrid from "@/components/PublicGalleryGrid";
import { getSiteData } from "@/lib/site-data";


type PublicGallery = {
  id: string;
  title: string;
  description: string | null;
  items: Array<{
    id: string;
    title: string | null;
    url: string;
    thumbnailUrl: string | null;
    altText: string | null;
    type: string;
    cause: { title: string } | null;
  }>;
};

export default async function GalleryPage() {
  const galleries = await getSiteData<PublicGallery>("gallery");
  const loadFailed = galleries === null;
  const items = (galleries ?? []).flatMap((gallery) =>
    gallery.items.map((item) => ({
      ...item,
      galleryTitle: gallery.title,
      galleryDescription: gallery.description,
    }))
  );

  return (
    <main>
      <PageHero
        eyebrow="Gallery"
        title="Community moments and shared progress."
        description="Explore photographs and media from HEMT programmes, events, and community partnerships."
      />
      {items.length === 0 && (
        <section className="gallery-public-section">
          <p>{loadFailed ? "The gallery could not be loaded. Please refresh the page." : "No photos or videos have been published yet."}</p>
        </section>
      )}
      {items.length > 0 && (
        <section className="gallery-public-section">
          <PublicGalleryGrid items={items} />
        </section>
      )}
    </main>
  );
}
