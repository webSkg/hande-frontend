import { getSiteData } from "@/lib/site-data";

type TeamDirectoryProps = { group: "TEAM" | "BOARD" };

export default async function TeamDirectory({ group }: TeamDirectoryProps) {
  const members = (await getSiteData<{ id: string; name: string; role: string; description: string; imageUrl: string | null }>("team", { group })) ?? [];

  if (!members.length) {
    return <p className="gallery-empty">Team profiles will be published here soon.</p>;
  }

  return (
    <div className="team-directory-grid">
      {members.map((member) => (
        <article className="gallery-public-card team-directory-card" key={member.id}>
          {member.imageUrl ? (
            <div className="team-directory-photo">
              <img loading="lazy" decoding="async" src={member.imageUrl} alt={member.name} />
            </div>
          ) : (
            <div className="team-directory-photo team-directory-placeholder" aria-hidden="true">
              {member.name.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="gallery-public-copy">
            <p>{member.role}</p>
            <h3>{member.name}</h3>
            {member.description && <span>{member.description}</span>}
          </div>
        </article>
      ))}
    </div>
  );
}
