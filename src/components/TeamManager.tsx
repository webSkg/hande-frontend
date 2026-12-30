"use client";

import { useState } from "react";
import CmsUpload from "./CmsUpload";

const pages = { TEAM: "Our team", BOARD: "Board members", GEN_Z: "Impactful Gen Z" };

export type TeamMember = {
  id: string;
  name: string;
  role: string;
  description: string;
  imageUrl: string | null;
  group: keyof typeof pages;
  sortOrder: number;
  featured:boolean;
  socialLinks:string[];
  publishStatus: "DRAFT" | "PUBLISHED" | "ARCHIVED";
};

const emptyMember = (): Omit<TeamMember, "id"> => ({ name: "", role: "", description: "", imageUrl: "", group: "TEAM", featured:false, socialLinks:[], sortOrder: 0, publishStatus: "DRAFT" });

export default function TeamManager({ members, onChanged }: { members: TeamMember[]; onChanged: () => void }) {
  const [editing, setEditing] = useState<(TeamMember | Omit<TeamMember, "id">) | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!editing) return;
    setBusy(true);
    setMessage("");
    const isNew = !("id" in editing);
    const response = await fetch(isNew ? "/api/admin/team" : `/api/admin/team/${editing.id}`, {
      method: isNew ? "POST" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({...editing,socialLinks:[...new Set(editing.socialLinks.map(url=>url.trim()).filter(Boolean))]}),
    }).catch(()=>null);
    const result = await response?.json().catch(() => null);
    if (response?.ok) {
      setEditing(null);
      setMessage("Team profile saved.");
      onChanged();
    } else setMessage(result?.error || "Unable to save team profile.");
    setBusy(false);
  }

  async function remove(member: TeamMember) {
    if (!confirm(`Delete ${member.name}'s profile?`)) return;
    const response = await fetch(`/api/admin/team/${member.id}`, { method: "DELETE" });
    if (response.ok) onChanged();
  }

  return (
    <div className="cms-manager team-manager">
      <div className="cms-toolbar"><div><h2>Team, Gen Z and board profiles</h2><p>Add photos, roles, and short bios. Choose Our team, Impactful Gen Z or Board members for each profile.</p></div><button className="button-primary" type="button" disabled={busy||uploading} onClick={() => { setEditing(emptyMember()); setMessage(""); }}>+ Add person</button></div>
      {!editing && message && <p role="status">{message}</p>}
      {editing && <form className="cms-form" onSubmit={save}>
        <div className="cms-form-grid">
          <label>Name<input value={editing.name} onChange={(event) => setEditing({ ...editing, name: event.target.value })} required /></label>
          <label>Role / impact title{editing.group==="GEN_Z"?" (optional)":""}<input minLength={2} value={editing.role} onChange={(event) => setEditing({ ...editing, role: event.target.value })} required={editing.group!=="GEN_Z"} /></label>
          <label>Page<select value={editing.group} onChange={(event) => setEditing({ ...editing, group: event.target.value as TeamMember["group"] })}>{Object.entries(pages).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
          <label>Visibility<select value={editing.publishStatus} onChange={(event) => setEditing({ ...editing, publishStatus: event.target.value as TeamMember["publishStatus"] })}><option value="DRAFT">DRAFT</option><option value="PUBLISHED">PUBLISHED</option><option value="ARCHIVED">ARCHIVED</option></select></label>
        </div>
        <label>Short description<textarea value={editing.description} onChange={(event) => setEditing({ ...editing, description: event.target.value })} /></label>
        <label>Display order<input type="number" min="0" value={editing.sortOrder} onChange={(event) => setEditing({ ...editing, sortOrder: Number(event.target.value) })} /></label>
        <label>Social links (one full URL per line, up to eight)<textarea value={editing.socialLinks.join("\n")} onChange={e=>setEditing({...editing,socialLinks:e.target.value.split("\n")})}/></label>
        <label className="cms-tick"><input type="checkbox" checked={editing.featured} onChange={e=>setEditing({...editing,featured:e.target.checked})}/>Featured profile · shows first</label>
        <CmsUpload purpose="profile" title={editing.name} value={editing.imageUrl||""} disabled={busy||uploading} onBusy={setUploading} onChange={imageUrl=>setEditing(current=>current?{...current,imageUrl}:current)}/>
        {message && <p className="admin-error">{message}</p>}
        <div className="cms-actions"><button className="button-primary" type="submit" disabled={busy || uploading}>{busy ? "Saving…" : "Save profile"}</button><button className="cms-button secondary" type="button" onClick={() => setEditing(null)}>Cancel</button></div>
      </form>}
      <div className="table-wrap"><table><thead><tr><th>Person</th><th>Page</th><th>Visibility</th><th>Actions</th></tr></thead><tbody>{members.map((member) => <tr key={member.id}><td><strong>{member.name}{member.featured?" ★":""}</strong><small>{member.role && member.role+" · "}Order {member.sortOrder}</small></td><td>{pages[member.group]}</td><td>{member.publishStatus}</td><td><div className="cms-row-actions"><button type="button" disabled={busy||uploading} onClick={() => { setEditing({ ...member }); setMessage(""); }}>Edit</button><button type="button" className="danger" onClick={() => void remove(member)}>Delete</button></div></td></tr>)}</tbody></table></div>
    </div>
  );
}
