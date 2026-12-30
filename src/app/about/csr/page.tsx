import { getAbout } from "@/lib/site-data";
import Partnership from "@/components/Partnership";
import "@/components/about.css";

export default async function CsrPage() {
  const copy = await getAbout();
  if (!copy) return <main className="about-wrap about-standalone"><p role="alert">Unable to load partnership information. Please refresh.</p></main>;
  return <main className="about-wrap about-standalone">
    <p className="about-kicker">Corporate social responsibility</p>
    <h1>{copy.csrTitle}</h1>
    <p className="about-intro">{copy.csrIntro}</p>
    <Partnership areas={copy.areas} budgets={copy.budgets}/>
  </main>;
}
