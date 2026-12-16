"use client";

import { Maximize, Minimize } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

type SafariVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

export default function FullscreenPlayer({ children }: { children: ReactNode }) {
  const player = useRef<HTMLDivElement>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    function syncFullscreen() {
      setFullscreen(Boolean(player.current && document.fullscreenElement === player.current));
    }
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  async function toggleFullscreen() {
    const frame = player.current;
    if (!frame) return;
    setError("");
    try {
      if (document.fullscreenElement === frame) {
        await document.exitFullscreen();
        return;
      }
      if (document.fullscreenEnabled && frame.requestFullscreen) {
        await frame.requestFullscreen();
        return;
      }
      const video = frame.querySelector<SafariVideo>("video");
      if (video?.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
        return;
      }
    } catch {
      setError("Бүтэн дэлгэц нээхэд алдаа гарлаа.");
      return;
    }
    setError("Энэ хөтөч тоглуулагчийг бүтэн дэлгэцээр нээхийг дэмжихгүй байна.");
  }

  return <div ref={player} className="kinomon-player overflow-hidden rounded-xl border border-white/10 bg-black">
    <div className="flex min-h-11 flex-wrap items-center justify-end gap-2 bg-[#101218] px-2 py-1.5">
      {error && <p className="mr-auto text-xs text-white/75" role="status">{error}</p>}
      <button type="button" onClick={toggleFullscreen} aria-pressed={fullscreen}
        className="inline-flex items-center gap-2 rounded-md border border-white/20 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/15 focus-visible:outline-2">
        {fullscreen ? <Minimize size={15} aria-hidden="true"/> : <Maximize size={15} aria-hidden="true"/>}
        {fullscreen ? "Бүтэн дэлгэцээс гарах" : "Бүтэн дэлгэц"}
      </button>
    </div>
    <div className="kinomon-player-media aspect-video min-h-0 bg-black">{children}</div>
  </div>;
}
