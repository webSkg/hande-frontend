import { notFound } from "next/navigation";
import PageHero from "@/components/PageHero";
import { getPublishedResources } from "@/lib/site-data";

export default async function ResourceDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [resource] = await getPublishedResources(slug);
  if (!resource) notFound();
  return <main><PageHero eyebrow={resource.type.replace(/_/g, " ")} title={resource.title} description={resource.excerpt || "HEMT resource"}/><section className="content-section"><article className="content-card"><p>{resource.content}</p>{resource.documentUrl && <a className="button-main" href={resource.documentUrl} target="_blank">View document</a>}</article></section></main>;
}
