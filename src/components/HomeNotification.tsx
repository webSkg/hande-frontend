"use client";

import { useEffect, useRef, useState } from "react";
import type { HomeNotice, Poster } from "@/lib/home-notification";
import { responsiveImage } from "@/lib/responsive-image";
import styles from "./HomeNotification.module.css";

const seenKey = "hemt:poster";
const posterKey = (p: Poster) => p.startsAt + "|" + p.imageUrl;

function wasClosed(p: Poster) {
  try { return sessionStorage.getItem(seenKey) === posterKey(p); }
  catch { return false; }
}

// Browsers clamp timeouts longer than about 25 days.
function at(time: number, fn: () => void) {
  let timer: number;
  function check() {
    const delay = time - Date.now();
    if (delay <= 0) fn();
    else timer = window.setTimeout(check, Math.min(delay, 2_147_483_647));
  }
  timer = window.setTimeout(check, 0);
  return () => window.clearTimeout(timer);
}

export default function HomeNotification({ notice }: { notice: HomeNotice }) {
  const [poster, setPoster] = useState<Poster | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const abort = new AbortController();
    let cancel: () => void;
    function schedule(next: HomeNotice | null) {
      if (!next || abort.signal.aborted) return;
      if ("endsAt" in next) {
        if (Date.now() >= Date.parse(next.endsAt) || wasClosed(next)) return;
        setPoster(next);
        cancel = at(Date.parse(next.endsAt), () => setPoster(null));
      } else {
        // A tab opened before the start gets only the timestamp. Recheck once when due.
        cancel = at(Date.parse(next.startsAt), async () => {
          try {
            const res = await fetch("/api/public/notification", { cache: "no-store", signal: abort.signal });
            if (!res.ok) return;
            const { notification } = await res.json();
            if (notification && ("endsAt" in notification || Date.parse(notification.startsAt) > Date.now())) {
              schedule(notification);
            }
          } catch { /* A poster must never block the homepage. */ }
        });
      }
    }
    const init = window.setTimeout(() => schedule(notice), 0);
    return () => { window.clearTimeout(init); cancel?.(); abort.abort(); };
  }, [notice]);

  if (!poster) return null;
  function dismiss() {
    if (!poster) return;
    try { sessionStorage.setItem(seenKey, posterKey(poster)); } catch { /* Private browsing */ }
    setPoster(null);
  }

  return (
    <dialog ref={dialog} className={styles.popup} aria-label={poster.title}
      onCancel={dismiss} onClick={e => { if (e.target === e.currentTarget) dismiss(); }}>
      <a className={styles.link} href="/donate" onClick={dismiss}
        aria-label={[poster.title, poster.message, "Donate Now"].filter(Boolean).join(" — ")}>
        {/* CMS images use Cloudinary variants. The bundled poster is already WebP. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...responsiveImage(poster.imageUrl, "(max-width: 620px) 94vw, 580px")}
          alt={poster.title} decoding="async"
          onLoad={() => {
            const el = dialog.current;
            if (el && !el.open && Date.now() < Date.parse(poster.endsAt)) el.showModal();
          }}
          onError={() => setPoster(null)} />
        {!poster.printed && <div className={styles.caption}>
          <strong>{poster.title}</strong>
          {poster.message && <p>{poster.message}</p>}
          <span>Donate Now</span>
        </div>}
      </a>
      <button type="button" className={styles.close} aria-label="Close poster" onClick={dismiss}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor"
          strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M4 4l12 12m0-12L4 16"/></svg>
      </button>
    </dialog>
  );
}
