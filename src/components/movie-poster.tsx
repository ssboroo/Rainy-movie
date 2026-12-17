"use client";
import { useState } from "react";
function safePoster(value: string | null) {
  if (!value || !URL.canParse(value)) return null;
  const url = new URL(value);
  return url.protocol === "https:" && (url.hostname === "image.tmdb.org" || url.hostname === "wikimedia.org" || url.hostname.endsWith(".wikimedia.org")) ? url.href : null;
}

export default function MoviePoster({ posterUrl, tmdbId, title, year, className = "" }: ({ posterUrl: string | null; tmdbId?: never } | { posterUrl?: never; tmdbId: number }) & { title: string; year?: number | null; className?: string }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const src = posterUrl === undefined ? `/api/poster/${tmdbId}` : safePoster(posterUrl);
  return <div className={`relative aspect-[2/3] overflow-hidden rounded-lg bg-gradient-to-br from-[#40151b] via-[#191319] to-[#08090c] ${className}`}>
    {src && failedUrl !== src ? <img src={src} alt={title} loading="lazy" className="absolute inset-0 h-full w-full object-cover" onError={() => setFailedUrl(src)}/> : <div className="absolute inset-0 flex items-center justify-center p-4 text-center"><span className="line-clamp-4 text-sm font-bold text-white/80">{title}</span></div>}
    {year && <span className="absolute right-2 top-2 rounded bg-black/80 px-2 py-1 text-[11px] font-semibold text-white">{year}</span>}
  </div>;
}
