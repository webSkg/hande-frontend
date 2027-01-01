"use client";

import { useState, type FormEvent } from "react";
import type { NotificationSetting } from "@/lib/home-notification";
import CmsUpload from "./CmsUpload";
import CmsPreview from "./CmsPreview";
import styles from "./NotificationManager.module.css";

const day = 86_400_000;
const toIST = (utc: string) => new Date(Date.parse(utc) + 330 * 60_000).toISOString().slice(0, 16);
const toUTC = (ist: string) => new Date(ist + ":00+05:30").toISOString();

function nextDay() {
  const start = Math.floor(Date.now() / 60_000) * 60_000;
  return { startsAt: new Date(start).toISOString(), endsAt: new Date(start + day).toISOString() };
}

function status(value: NotificationSetting | null) {
  if (!value?.enabled) return "Off";
  if (Date.now() >= Date.parse(value.endsAt)) return "Ended";
  return Date.now() < Date.parse(value.startsAt) ? "Scheduled" : "Live";
}

export default function NotificationManager({ initial }: { initial: NotificationSetting | null }) {
  const [saved, setSaved] = useState(initial);
  const [form, setForm] = useState<NotificationSetting>(() => initial ?? {
    ...nextDay(), title: "", message: "", imageUrl: "", enabled: false, printed: false,
  });
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  function edit(patch: Partial<NotificationSetting>) {
    setFeedback("");
    setForm(current => ({ ...current, ...patch }));
  }
  async function save(event: FormEvent) {
    event.preventDefault();
    if (!form.imageUrl) return setFeedback("Upload a poster before saving.");
    if (Date.parse(form.endsAt) <= Date.parse(form.startsAt)) return setFeedback("End time must be after start time.");
    if (form.enabled && Date.parse(form.endsAt) <= Date.now()) return setFeedback("Choose a future end time or turn the poster off.");
    setBusy(true);
    setFeedback("Saving…");
    try {
      const res = await fetch("/api/admin/notification", {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) return setFeedback(data.error || "Couldn't save the schedule.");
      setForm(data.notification);
      setSaved(data.notification);
      setFeedback(data.notification.enabled ? "Homepage schedule saved." : "Saved. The poster is off.");
    } catch {
      setFeedback("Unable to save. Check your connection and retry.");
    } finally { setBusy(false); }
  }

  return <>
    <div className="dashboard-heading">
      <div><p className="eyebrow">CMS · Homepage</p><h1>Notifications</h1></div>
      <b className={styles.status}>{status(saved)}</b>
    </div>
    <p>Schedule one homepage poster at a time. Saving replaces the previous schedule.</p>
    <section className={styles.editor}>
      <form className="cms-form" onSubmit={save}>
        <fieldset disabled={busy} className={styles.fields}>
          <label>Occasion
            <input required maxLength={100} placeholder="Happy New Year" value={form.title}
              onChange={e => edit({ title: e.target.value })}/>
          </label>
          <label>Donation message
            <textarea rows={3} maxLength={280} value={form.message} onChange={e => edit({ message: e.target.value })}/>
          </label>
          <CmsUpload purpose="poster" title={form.title || "Homepage poster"} value={form.imageUrl}
            disabled={busy} onBusy={setBusy} onChange={imageUrl => edit({ imageUrl })}/>
          <label className="cms-tick"><input type="checkbox" checked={form.printed}
            onChange={e => edit({ printed: e.target.checked })}/>The artwork already includes the message and Donate Now button</label>
          <small>{form.printed ? "The text above will be read by screen readers." : "The title, message and Donate Now button appear below the image."}</small>
          <div className={styles.times}><strong>India time (IST)</strong>
            <button type="button" onClick={() => edit(nextDay())}>Set next 24 hours</button>
          </div>
          <div className="cms-form-grid">
            {(["startsAt", "endsAt"] as const).map(key =>
              <label key={key}>{key === "startsAt" ? "Start" : "End"}
                <input required type="datetime-local" value={form[key] ? toIST(form[key]) : ""}
                  onChange={e => edit({ [key]: e.target.value ? toUTC(e.target.value) : "" })}/>
              </label>)}
          </div>
          <label className="cms-tick"><input type="checkbox" checked={form.enabled}
            onChange={e => edit({ enabled: e.target.checked })}/>Show this poster during the scheduled time</label>
          <button type="submit" className="button-primary">Save schedule</button>
        </fieldset>
        <p role="status">{feedback}</p>
      </form>
      <div className={styles.preview}>
        <h2>Poster preview</h2>
        {form.imageUrl ? <figure>
          <CmsPreview src={form.imageUrl} alt={form.title} width={340} height={425} sizes="340px" />
          {!form.printed && <figcaption><strong>{form.title}</strong><p>{form.message}</p><span>Donate Now</span></figcaption>}
        </figure> : <p>Upload a JPG, PNG or WebP. A portrait image works best.</p>}
        <p>The whole poster opens <a href="/donate" target="_blank" rel="noreferrer">the donation page</a>.</p>
      </div>
    </section>
  </>;
}
