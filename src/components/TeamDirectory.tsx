import { ArrowUpRight } from "lucide-react";
import { getSiteData } from "@/lib/site-data";
import "./about.css";

export type Member = {id:string;name:string;role:string;imageUrl:string|null;description:string;featured:boolean;socialLinks:string[]};

export default async function TeamDirectory({group}:{group:"TEAM"|"BOARD"|"GEN_Z"}) {
  const members = await getSiteData<Member>("team",{group});
  if (!members) return <p className="hemt-empty" role="alert">Profiles could not be loaded. Please refresh to retry.</p>;
  if (!members.length) return <p className="hemt-empty">There are no published profiles yet.</p>;
  if (group !== "BOARD") {
    const {default: TeamCollage} = await import("./TeamCollage");
    return <TeamCollage members={members}/>;
  }
  return members.map((member, index) => (
    <BoardProfile key={member.id} member={member} first={index === 0}/>
  ));
}

function BoardProfile({member, first}: {member: Member; first: boolean}) {
  const {imageUrl, name, role, description, socialLinks} = member;
  const src = imageUrl || "";
  const cloud = src.startsWith("https://res.cloudinary.com/") && src.includes("/image/upload/");
  const photo = (width: number, closeUp = false) => {
    const crop = closeUp ? "c_thumb,g_face,z_0.46,h_" + Math.round(width * 1.1) : "c_limit";
    return src.replace("/image/upload/", "/image/upload/e_trim:8/" + crop + ",w_" + width + ",f_auto,q_auto/");
  };
  const paragraphs = description?.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  return (
    <article className={"board-profile" + (member.featured ? " is-featured" : "")}>
      <div className="board-portrait">
        {src ? (
          <picture>
            {cloud && <source media="(max-width:960px)"
              srcSet={[168, 336, 504].map(w => photo(w, true) + " " + w + "w").join(", ")}
              sizes="(max-width:384px) 96px, (max-width:672px) 25vw, 168px"/>}
            {/* The CMS sizes local photos on upload. Cloudinary delivers responsive crops. */}
            <img src={cloud ? photo(720) : src} alt={name} width={600} height={750} decoding="async"
              loading={first ? "eager" : "lazy"}
              srcSet={cloud ? [360, 720, 1080].map(w => photo(w) + " " + w + "w").join(", ") : undefined}
              sizes="(max-width:1240px) 29vw, 360px"/>
          </picture>
        ) : <span aria-hidden>{name.trim().split(/\s+/).slice(0,2).map(word => word[0]).join("")}</span>}
      </div>
      <div className="board-identity">
        <h2>{name}</h2>
        {role && <p>{role}</p>}
      </div>
      <div className="board-bio">
        {paragraphs?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        {!!socialLinks?.length && <div className="board-links">
          {socialLinks.map(link => (
            <a key={link} href={link} target="_blank" rel="noopener noreferrer"
              aria-label={name + " on " + new URL(link).hostname}>
              {new URL(link).hostname.replace(/^www\./,"")}<ArrowUpRight size={15} aria-hidden/>
            </a>
          ))}
        </div>}
      </div>
    </article>
  );
}
