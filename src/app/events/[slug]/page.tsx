import { notFound } from "next/navigation";
import PageHero from "@/components/PageHero";
import { getPublishedEvents } from "@/lib/site-data";

export default async function EventDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [event] = await getPublishedEvents(slug);
  if (!event) notFound();
  return <main><PageHero eyebrow="Event" title={event.title} description={event.description}/><section className="content-section"><article className="content-card"><p>{event.content || event.description}</p><p><strong>Location:</strong> {event.location || "To be announced"}</p><p><strong>Date:</strong> {event.startAt.toLocaleString("en-IN")}</p>{event.registrationUrl && <a className="button-main" href={event.registrationUrl}>Register</a>}</article></section></main>;
}
