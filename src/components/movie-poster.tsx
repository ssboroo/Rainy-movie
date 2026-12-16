"use client";
import { useState } from "react";
export default function MoviePoster({ tmdbId, title, year, className = "" }: { tmdbId: number; title: string; year?: number | null; className?: string }) {
  const [failed, setFailed] = useState(false);
  return <div className={`relative aspect-[2/3] overflow-hidden rounded-lg bg-gradient-to-br from-[#40151b] via-[#191319] to-[#08090c] ${className}`}>
    {!failed ? <img src={`/api/poster/${tmdbId}`} alt={title} loading="lazy" className="absolute inset-0 h-full w-full object-cover" onError={() => setFailed(true)}/> : <div className="absolute inset-0 flex items-center justify-center p-4 text-center"><span className="line-clamp-4 text-sm font-bold text-white/80">{title}</span></div>}
    {year && <span className="absolute right-2 top-2 rounded bg-black/80 px-2 py-1 text-[11px] font-semibold text-white">{year}</span>}
  </div>;
}
