"use client";

import { Maximize, Minimize } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

type SafariVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

export default function FullscreenPlayer({ children }: { children: ReactNode }) {
  const player = useRef<HTMLDivElement>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    function syncFullscreen() {
      setFullscreen(Boolean(player.current && document.fullscreenElement === player.current));
    }
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  useEffect(() => {
    if (!expanded) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setExpanded(false);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [expanded]);

  async function toggleFullscreen() {
    const frame = player.current;
    if (!frame) return;
    if (expanded) {
      setExpanded(false);
      return;
    }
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
      if (document.fullscreenElement === frame) return;
    }
    setExpanded(true);
  }

  const large = fullscreen || expanded;
  return <div ref={player} data-expanded={expanded} className="kinomon-player overflow-hidden rounded-xl border border-white/10 bg-black">
    <div className="flex min-h-11 items-center justify-end gap-2 bg-[#101218] px-2 py-1.5">
      <button type="button" onClick={toggleFullscreen} aria-pressed={large}
        className="inline-flex min-h-10 items-center gap-2 rounded-md border border-white/20 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/15 focus-visible:outline-2">
        {large ? <Minimize size={15} aria-hidden="true"/> : <Maximize size={15} aria-hidden="true"/>}
        {large ? "Бүтэн дэлгэцээс гарах" : "Бүтэн дэлгэц"}
      </button>
    </div>
    <div className="kinomon-player-media aspect-video min-h-0 bg-black">{children}</div>
  </div>;
}
