import GenZImpact from "@/components/GenZImpact";
import TeamDirectory from "@/components/TeamDirectory";
import { getAbout } from "@/lib/site-data";
import styles from "./page.module.css";

export default async function OurTeamPage() {
  const copy = await getAbout();
  return <main className={"about-wrap about-standalone " + styles.team}>
    <p className="about-kicker">About HEMT &nbsp; / &nbsp; Our team</p>
    <h1>People behind <em>the work</em></h1>
    {copy && <p className="about-intro">{copy.team}</p>}
    <TeamDirectory group="TEAM"/>
    {copy && <GenZImpact copy={copy}/>}
  </main>;
}
