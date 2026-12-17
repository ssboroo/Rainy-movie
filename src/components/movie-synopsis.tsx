"use client";

import { useState } from "react";

export default function MovieSynopsis({ slug, english, mongolian, inline }: {
  slug: string; english: string | null; mongolian: string | null; inline: boolean;
}) {
  const [translation, setTranslation] = useState(mongolian);
  const [showMn, setShowMn] = useState(!english && Boolean(mongolian));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const googleUrl = english ? `https://translate.google.com/?${new URLSearchParams({ sl: "en", tl: "mn", text: english, op: "translate" })}` : "";

  async function showTranslation() {
    if (translation) { setShowMn(true); return; }
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/movies/${encodeURIComponent(slug)}/translate`, { method: "POST" });
      const result = await response.json();
      if (!response.ok || typeof result.translation !== "string") throw new Error("Unavailable");
      setTranslation(result.translation);
      setShowMn(true);
    } catch {
      setError("Сайт дотор түр орчуулж чадсангүй.");
    } finally { setBusy(false); }
  }

  return <section className="mt-5" aria-label="Киноны тайлбар">
    <p lang={showMn ? "mn" : "en"} className="max-w-3xl whitespace-pre-line text-sm leading-7 text-white/80">
      {(showMn ? translation : english) || "Киноны тайлбар одоогоор алга."}
    </p>
    {english && <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-bold">
      {showMn ? <button type="button" onClick={() => setShowMn(false)} className="rounded-md border border-white/20 px-3 py-2">Англи эх</button> :
        inline || translation ? <button type="button" onClick={showTranslation} disabled={busy} className="rounded-md border border-white/20 px-3 py-2 disabled:opacity-50">{busy ? "Орчуулж байна…" : "Монгол руу орчуулах"}</button> : null}
      {!showMn && (!inline && !translation || error) && <a className="rounded-md border border-white/20 px-3 py-2"
        href={googleUrl} target="_blank" rel="noopener noreferrer">Google Translate-ээр орчуулах ↗</a>}
      {error && <span role="status" className="text-white/65">{error}</span>}
    </div>}
  </section>;
}
