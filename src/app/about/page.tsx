import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BookOpen, HeartHandshake, Compass } from "lucide-react";
import DocumentShowcase from "@/components/DocumentShowcase";
import { getAbout } from "@/lib/site-data";
import "@/components/about.css";

export default async function AboutPage() {
  const copy = await getAbout();
  if (!copy) return <main className="about-wrap about-standalone"><h1>About HEMT</h1><p role="alert">Please refresh to load the trust’s information.</p></main>;
  const parts = [
    {label:"Our Story",text:copy.story,Icon:BookOpen,href:"/about/our-story"},
    {label:"Mission & Vision",text:copy.mission,Icon:Compass,href:"/about/mission-vision"},
    {label:"Objectives",text:copy.objectives,Icon:HeartHandshake,href:"/about/our-impact"},
  ];
  return <main className="hemt-about">
    <div className="about-wrap">
      <section className="about-lead">
        <div>
          <p className="about-kicker">About the trust</p>
          <h1>{copy.heading}</h1>
          <p className="about-intro">{copy.intro}</p>
        </div>
        <div className="about-photo">
          <Image src={copy.photo} alt={copy.photoDescription} unoptimized={!copy.photo.startsWith("/baner")} fill fetchPriority="high" loading="eager" sizes="(max-width: 900px) 100vw, 600px"/>
        </div>
      </section>
      <section className="about-pillars" aria-label="Our work">
        {parts.map(({label,text,Icon,href})=><article key={label}><Icon aria-hidden size={25}/><h2><Link href={href}>{label} <ArrowUpRight size={18}/></Link></h2><p>{text}</p></article>)}
      </section>
      <section id="documents" className="about-documents" aria-labelledby="documents-heading">
        <p className="about-kicker">Transparency</p>
        <h2 id="documents-heading">Official documents</h2>
        <p className="about-intro">Preview our registrations and certificates or download the original PDFs.</p>
        <Suspense fallback={<p role="status">Loading documents…</p>}>
          <DocumentShowcase/>
        </Suspense>
      </section>
    </div>
  </main>;
}
