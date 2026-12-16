"use client";

import { useEffect, useRef, useState } from "react";
import FullscreenPlayer from "@/components/fullscreen-player";

type Props = { tmdbId: number; embedUrl: string; title: string };
type Source = "primary" | "backup";
const backupUrl = (id: number) => `https://bingeapi.st/embed/movie/${encodeURIComponent(String(id))}`;

export default function MoviePlayer({ tmdbId, embedUrl, title }: Props) {
  const [source, setSource] = useState<Source>("primary");
  const [failed, setFailed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollPosition = useRef(0);

  function clearTimer() { if (timer.current) clearTimeout(timer.current); timer.current = null; }
  function startWatchdog() {
    clearTimer();
    timer.current = setTimeout(() => {
      setSource(current => current === "primary" ? "backup" : current);
      if (source === "backup") setFailed(true);
    }, 4000);
  }
  function switchSource(next: Source) {
    clearTimer();
    setFailed(false);
    setSource(next);
    startWatchdog();
  }
  useEffect(() => {
    scrollPosition.current = window.scrollY;
    startWatchdog();
    return () => { clearTimer(); };
  // A new iframe is mounted when the selected source changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source]);

  function closeError() { window.scrollTo({ top: scrollPosition.current, behavior: "instant" }); }
  const src = source === "primary" ? embedUrl : backupUrl(tmdbId);

  return <section className="w-full">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs uppercase tracking-[.18em] text-white/45">Тоглуулах сервер</p>
      <div className="flex gap-2">
        <button onClick={() => switchSource("primary")} aria-pressed={source === "primary"} className={`rounded-md border px-3 py-2 text-xs ${source === "primary" ? "border-[#e50914] bg-[#e50914]/15 text-white" : "border-white/15 text-white/55"}`}>Үндсэн сервер</button>
        <button onClick={() => switchSource("backup")} aria-pressed={source === "backup"} className={`rounded-md border px-3 py-2 text-xs ${source === "backup" ? "border-[#e50914] bg-[#e50914]/15 text-white" : "border-white/15 text-white/55"}`}>Нөөц сервер</button>
      </div>
    </div>
    <FullscreenPlayer>
    {failed ? <div className="flex h-full flex-col items-center justify-center gap-4 rounded-xl border border-white/10 bg-[#111319] p-6 text-center"><p>Видео тоглуулах сервер холбогдсонгүй.</p><button onClick={() => { setFailed(false); switchSource(source === "primary" ? "backup" : "primary"); }} className="rounded-md bg-[#e50914] px-5 py-3 text-sm font-bold">Нөгөө серверээр оролдох</button><button onClick={closeError} className="text-xs text-white/45">Хуудасны байрлалыг хадгалах</button></div> :
        <iframe key={source} src={src} title={title} className="h-full w-full" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" sandbox="allow-scripts allow-same-origin allow-presentation" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" onLoad={clearTimer} onError={() => { if (source === "primary") switchSource("backup"); else setFailed(true); }}/>
    }
    </FullscreenPlayer>
  </section>;
}
