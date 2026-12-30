import { Suspense } from "react";
import { BriefcaseBusiness, GraduationCap, HeartPulse, LifeBuoy, UsersRound, Utensils } from "lucide-react";
import type { AboutCopy } from "@/lib/site-data";
import TeamDirectory from "./TeamDirectory";
import styles from "./GenZImpact.module.css";

const icons = [HeartPulse, GraduationCap, Utensils, LifeBuoy, BriefcaseBusiness, UsersRound];

export default function GenZImpact({copy}:{copy:AboutCopy}) {
  const areas = copy.genZAreas.split("\n").map(line => line.trim()).filter(Boolean);

  return (
    <section id="impactful-gen-z" className={styles.impact} aria-labelledby="gen-z-heading">
      <div className={styles.opening}>
        <div>
          <p className="about-kicker">{copy.genZLabel}</p>
          <h2 id="gen-z-heading">{copy.genZHeading}</h2>
        </div>
        <div className={styles.intro}>
          <p>{copy.genZLead}</p>
          <p>{copy.genZIntro}</p>
        </div>
      </div>

      <Suspense fallback={<p role="status">Loading Gen Z profiles…</p>}>
        <TeamDirectory group="GEN_Z"/>
      </Suspense>

      <p className={styles.focus}>{copy.genZFocus}</p>
      <ul className={styles.areas}>
        {areas.map((line,i) => {
          const divider = line.indexOf(":");
          const Icon = icons[i] ?? UsersRound;
          return (
            <li key={i}>
              <Icon size={25} strokeWidth={1.8} aria-hidden/>
              <div>
                <h3>{divider < 0 ? line : line.slice(0,divider).trim()}</h3>
                {divider >= 0 && <p>{line.slice(divider+1).trim()}</p>}
              </div>
            </li>
          );
        })}
      </ul>
      <p className={styles.action}>{copy.genZAction}</p>
      <div className={styles.closing}>
        <div><h3 className="about-kicker">Our Vision</h3><p>{copy.genZVision}</p></div>
        <div><h3 className="about-kicker">Our Belief</h3><p>{copy.genZBelief}</p></div>
      </div>
    </section>
  );
}
