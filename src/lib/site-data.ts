import { connection } from "next/server";
import type { GalleryPageData } from "./gallery";
import type { HomeNotice } from "./home-notification";

type Summary = { id: string; title: string; slug: string; description: string };
type Cause = Summary & {
  featuredImage: string | null; status: string; targetAmount: string; raisedAmount: number;
  location: string | null; content: string;
};
type Program = Summary & { objectives: string; activities: string; outcomes: string };
type SiteEvent = Summary & {
  status: string; content: string; location: string | null; startAt: string; registrationUrl: string | null;
};
type Resource = {
  id: string; title: string; slug: string; excerpt: string | null; type: string;
  content: string; documentUrl: string | null;
};


export type HomeData = {
  notification?: HomeNotice | null;
  total: number; programs: number; events: number;
  causes: Omit<Cause, "content" | "location">[];
};

export type AboutCopy = {
  heading:string; intro:string; photo:string; photoDescription:string; story:string; mission:string;
  objectives:string; team:string; csrTitle:string; csrIntro:string; areas:string[]; budgets:string[];
  genZLabel:string; genZHeading:string; genZLead:string; genZIntro:string; genZFocus:string;
  genZAreas:string; genZAction:string; genZVision:string; genZBelief:string;
};
export function getAbout() { return readPublic<AboutCopy>("about"); }

export function getHomeData() {
  return readPublic<HomeData>("home");
}

export function getGalleryPage() {
  return readPublic<GalleryPageData>("gallery", { page: "1" });
}

export function getSiteData<T>(section: string, params: Record<string, string> = {}) {
  return readPublic<T[]>(section, params);
}

// The backend owns the shared cache and invalidates it after edits.
async function readPublic<T>(section: string, params: Record<string, string> = {}): Promise<T | null> {
  await connection();
  const url = new URL(`/api/public/${section}`, process.env.BACKEND_URL || "http://127.0.0.1:3001");
  url.search = new URLSearchParams(params).toString();
  try {
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) return null;
    return await response.json() as T;
  } catch {
    return null;
  }
}

export function getPublishedCauses(slug?: string) {
  return getSiteData<Cause>("causes", slug === undefined ? {} : { slug });
}

export async function getPublishedPrograms(slug?: string) {
  return (await getSiteData<Program>("programs", slug === undefined ? {} : { slug })) ?? [];
}

export async function getPublishedEvents(slug?: string) {
  const events = await getSiteData<SiteEvent>("events", slug === undefined ? {} : { slug });
  return (events ?? []).map((event) => ({ ...event, startAt: new Date(event.startAt) }));
}

export async function getPublishedResources(slug?: string) {
  return (await getSiteData<Resource>("resources", slug === undefined ? {} : { slug })) ?? [];
}
