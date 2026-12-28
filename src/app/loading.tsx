export default function Loading() {
  return (
    <main className="content-section" role="status" aria-live="polite">
      <p className="eyebrow">Loading…</p>
      <div aria-hidden="true" style={{ minHeight: "40vh", background: "var(--cream)", borderRadius: 18 }} />
    </main>
  );
}
