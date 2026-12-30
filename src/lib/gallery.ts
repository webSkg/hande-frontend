export type GalleryItem = {
  id: string;
  title: string | null;
  url: string;
  thumbnailUrl: string | null;
  altText: string | null;
  type: string;
  causeId: string;
  causeTitle: string | null;
  galleryTitle: string;
  galleryDescription: string | null;
  photoNumber: number;
};

export type GalleryPageData = {
  page: number;
  pages: number;
  limit: number;
  total: number;
  photoTotal: number;
  causes: { id: string; title: string | null }[];
  items: GalleryItem[];
};

// A small gallery already fits in the initial response. Keep filtering it instant.
export function filterSinglePage(initial: GalleryPageData, cause: string): GalleryPageData {
  if (cause === "all") return initial;
  let photoTotal = 0;
  const items = initial.items.filter(item => item.causeId === cause).map(item => {
    if (item.type !== "VIDEO") photoTotal++;
    return { ...item, photoNumber: photoTotal };
  });
  return { ...initial, items, total: items.length, photoTotal };
}

export async function fetchGalleryPage(page: number, cause: string, photosOnly = false): Promise<GalleryPageData> {
  const params = new URLSearchParams({ page: String(page), cause });
  if (photosOnly) params.set("photos", "1");
  const response = await fetch("/api/public/gallery?" + params, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error("Gallery unavailable");
  return response.json();
}
