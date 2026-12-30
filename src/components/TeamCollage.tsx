"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Member } from "./TeamDirectory";
import styles from "./TeamCollage.module.css";

function Portrait({member}: {member: Member}) {
  const [attempt, setAttempt] = useState(0);
  const src = member.imageUrl;
  const cloud = src?.startsWith("https://res.cloudinary.com/") && src.includes("/image/upload/");
  if (!src || attempt > (cloud ? 1 : 0)) {
    return <span>{member.name.trim().split(/\s+/).slice(0,2).map(word => word[0]).join("")}</span>;
  }
  const photo = (width: number) => {
    if (!cloud) return src;
    const crop = attempt ? "c_limit" : "e_trim:8/c_thumb,g_face,z_0.72,h_" + width;
    return src.replace("/image/upload/", "/image/upload/" + crop + ",w_" + width + ",f_auto,q_auto/");
  };
  // The CMS compresses local portraits on upload. Cloudinary delivers responsive thumbnails.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={photo(360)} alt="" loading="lazy" decoding="async" width={360} height={360}
    srcSet={cloud ? [180, 360, 540].map(w => photo(w) + " " + w + "w").join(", ") : undefined}
    sizes="(max-width:600px) 25vw, 170px" onError={() => setAttempt(attempt + 1)}/>;
}

function Flourish() {
  return <svg className={styles.flourish} viewBox="0 0 610 350" fill="none" aria-hidden="true">
    <path d="M14 193C-27 245 91 308 259 253S632 91 586 55C543 19 330 93 270 123S76 249 135 307"
      stroke="#87b9d6" strokeWidth="1.6" strokeDasharray="4 7" strokeLinecap="round"/>
    <path transform="translate(-1 -23)" d="M134 19l5 16 17 4-17 5-5 16-4-16-17-5 17-4zM158 12l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" fill="var(--orange)"/>
    <path d="M578 173l16-12m-13 23 23-3m-24 13 16 7" stroke="var(--brand)" strokeWidth="3.5" strokeLinecap="round"/>
  </svg>;
}

export default function TeamCollage({members}: {members: Member[]}) {
  const [selected, setSelected] = useState(0);
  const hover = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const cancelHover = () => clearTimeout(hover.current);
  useEffect(() => cancelHover, []);

  const active = selected < members.length ? selected : 0;
  const withDetails = members.some(m => m.description || m.role || m.socialLinks?.length);
  function select(index:number) {
    cancelHover();
    setSelected((index + members.length) % members.length);
  }

  return <div className={withDetails ? styles.layout : styles.portraitsOnly}>
    <div className={styles.mosaic}>
      <Flourish/>
      {members.map((member, index) => (
        <button type="button" key={member.id} aria-label={member.name} aria-pressed={index === active}
          className={styles.person}
          onPointerEnter={event => {
            if (event.pointerType === "mouse") {
              cancelHover();
              hover.current = setTimeout(() => select(index), 90);
            }
          }}
          onPointerLeave={cancelHover} onFocus={() => select(index)} onClick={() => select(index)}>
          <span className={styles.frame} aria-hidden="true"><Portrait member={member}/></span>
          <span className={styles.label}>{withDetails ? member.name.replace(/^Adv\.?\s+/i, "").split(" ")[0] : member.name}</span>
        </button>
      ))}
    </div>
    {withDetails && <div className={styles.detail}>
      <div className={styles.profiles} aria-live="polite" aria-atomic="true">
        {members.map((member,index) =>
          <article key={member.id} aria-hidden={index !== active} inert={index !== active}>
            <h2>{member.name}</h2>
            {member.role && <p className={styles.role}>{member.role}</p>}
            {member.description && <p className={styles.bio}>{member.description}</p>}
            {member.socialLinks?.map(url =>
              <a key={url} href={url} target="_blank" rel="noopener noreferrer">
                {new URL(url).hostname.replace(/^www\./,"")} <ArrowUpRight size={15} aria-hidden/>
              </a>)}
          </article>
        )}
      </div>
      {members.length > 1 && <div className={styles.controls}>
        <button type="button" aria-label="Previous team member" onClick={() => select(active - 1)}><ArrowLeft size={20}/></button>
        <span><b>{String(active + 1).padStart(2,"0")}</b> / {String(members.length).padStart(2,"0")}</span>
        <button type="button" aria-label="Next team member" onClick={() => select(active + 1)}><ArrowRight size={20}/></button>
      </div>}
    </div>}
  </div>;
}
