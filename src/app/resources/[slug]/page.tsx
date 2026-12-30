import { notFound, redirect } from "next/navigation";
import { getPublishedResources } from "@/lib/site-data";

export default async function LegacyDocumentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [document] = await getPublishedResources(slug);
  if (document?.type !== "NGO_DOCUMENT" || !document.documentUrl) notFound();
  redirect("/about#documents");
}
