"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X, Play, LoaderCircle, Clapperboard } from "lucide-react";
import type { VidnextItem } from "@/lib/vidnext";

type FeedResponse = { items?: VidnextItem[]; pagination?: { total_items?: number; next?: string | null } };
function safeEmbed(value?: string) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || !(url.hostname === "vidnext.pro" || url.hostname.endsWith(".vidnext.pro"))) return null;
    return url.toString();
  } catch { return null; }
}

export default function VidnextBrowser() {
  const [items, setItems] = useState<VidnextItem[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [selected, setSelected] = useState<VidnextItem | null>(null);
  const [playerSource, setPlayerSource] = useState<"vidnext" | "bingeapi">("vidnext");
  const [playerError, setPlayerError] = useState(false);
  const playerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sentinel = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);

  const load = useCallback(async () => {
    if (loadingRef.current || !hasMore) return;
    loadingRef.current = true;
    setLoading(true);
    try {
      const response = await fetch(`/api/feed?page=${page}&sort=added`, { cache: "no-store" });
      if (!response.ok) throw new Error("Киноны сан ачаалсангүй");
      const data = await response.json() as FeedResponse;
      const nextItems = Array.isArray(data.items) ? data.items : [];
      setItems(current => {
        const seen = new Set(current.map(item => String(item.id)));
        return [...current, ...nextItems.filter(item => !seen.has(String(item.id)))];
      });
      setHasMore(Boolean(data.pagination?.next) || nextItems.length >= 24);
      setPage(current => current + 1);
    } catch {
      setHasMore(false);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [hasMore, page]);

  useEffect(() => { void load(); }, []); // Initial page
  useEffect(() => {
    const node = sentinel.current;
    if (!node) return;
    const observer = new IntersectionObserver(entries => {
      if (entries[0]?.isIntersecting) void load();
    }, { rootMargin: "500px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [load]);

  useEffect(() => {
    if (!selected) return;
    setPlayerSource("vidnext");
    setPlayerError(false);
    if (playerTimer.current) clearTimeout(playerTimer.current);
    // Cross-origin iframe failures do not consistently fire onError; keep the 4s watchdog.
    playerTimer.current = setTimeout(() => {
      setPlayerSource(current => current === "vidnext" ? "bingeapi" : current);
    }, 4000);
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setSelected(null); };
    window.addEventListener("keydown", onKey);
    return () => { if (playerTimer.current) clearTimeout(playerTimer.current); document.body.style.overflow = old; window.removeEventListener("keydown", onKey); };
  }, [selected]);

  function play(item: VidnextItem) {
    if (!safeEmbed(item.embed)) return;
    setPlayerSource("vidnext");
    setPlayerError(false);
    setSelected(item);
    window.history.pushState({ rainyMoviePlayer: true }, "", `/watch/${encodeURIComponent(String(item.id))}`);
  }
  function switchToFallback() {
    if (playerTimer.current) clearTimeout(playerTimer.current);
    setPlayerSource(current => current === "vidnext" ? "bingeapi" : current);
  }
  function close() {
    if (playerTimer.current) clearTimeout(playerTimer.current);
    setSelected(null);
    if (window.location.pathname.startsWith("/watch/")) window.history.pushState({}, "", "/search");
  }

  return <section className="container min-h-screen py-12">
    <p className="text-xs font-bold tracking-[.3em] text-[#ffc629]">VIDNEXT MOVIE LIBRARY</p>
    <h1 className="mt-3 text-3xl font-black md:text-4xl">Киноны сан</h1>
    <p className="mt-2 text-sm text-white/45">Шинээр нэмэгдсэн кинонууд · Автомат ачаалалт</p>
    <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
      {items.map(item => <button key={String(item.id)} onClick={() => play(item)} className="group min-w-0 text-left" aria-label={`Үзэх: ${item.name}`}>
        <div className="relative aspect-[2/3] overflow-hidden rounded-xl border border-white/10 bg-[#15171d]">
          {item.poster ? <img src={item.poster} alt={item.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/> : <div className="flex h-full flex-col items-center justify-center gap-3 p-3 text-center text-white/40"><Clapperboard size={30}/><span className="text-sm">{item.name}</span></div>}
          <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition group-hover:bg-black/45 group-hover:opacity-100"><span className="grid size-12 place-items-center rounded-full bg-[#ffc629] text-black"><Play fill="currentColor" size={20}/></span></span>
          {item.quality && <span className="absolute left-2 top-2 rounded bg-black/80 px-2 py-1 text-[10px] font-bold text-[#ffc629]">{item.quality}</span>}
        </div>
        <span className="mt-2 block line-clamp-2 text-sm font-semibold group-hover:text-[#ffc629]">{item.name}</span>
        <span className="mt-1 block text-xs text-white/40">{item.year || "—"}</span>
      </button>)}
    </div>
    <div ref={sentinel} className="flex min-h-24 items-center justify-center">
      {loading && <span className="flex items-center gap-2 text-sm text-white/50"><LoaderCircle className="animate-spin" size={18}/> Кино ачаалж байна...</span>}
      {!hasMore && items.length > 0 && <span className="text-xs text-white/35">Бүх боломжтой үр дүнг ачааллаа.</span>}
    </div>
    {selected && <div role="dialog" aria-modal="true" aria-label={selected.name} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-3 sm:p-8" onClick={close}>
      <div className="w-full max-w-6xl" onClick={event => event.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between gap-4"><div><h2 className="font-bold">{selected.name}</h2><p className="text-xs text-white/40">{selected.year || ""} · {selected.quality || "HD"} · {playerSource === "vidnext" ? "Vidnext" : "BingeAPI нөөц сервер"}</p></div><button onClick={close} className="grid size-10 place-items-center rounded-full border border-white/15 hover:bg-white/10" aria-label="Хаах"><X/></button></div>
        {playerError ? <div className="flex aspect-video flex-col items-center justify-center gap-3 rounded-xl bg-[#111318] text-center"><p className="font-semibold">Энэ видеог одоогоор тоглуулах боломжгүй.</p><button onClick={() => { setPlayerError(false); setPlayerSource("vidnext"); }} className="rounded-lg bg-[#ffc629] px-4 py-2 text-sm font-bold text-black">Дахин оролдох</button></div> : <div className="aspect-video overflow-hidden rounded-xl bg-black">
          <iframe
            key={`${String(selected.id)}-${playerSource}`}
            src={playerSource === "vidnext" ? (safeEmbed(selected.embed) || undefined) : `https://bingeapi.st/embed/movie/${encodeURIComponent(String(selected.id))}`}
            title={selected.name}
            className="h-full w-full"
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
            sandbox="allow-scripts allow-same-origin allow-presentation" allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            onLoad={() => { if (playerTimer.current) clearTimeout(playerTimer.current); }}
            onError={() => { if (playerSource === "vidnext") switchToFallback(); else setPlayerError(true); }}
          />
        </div>}
      </div>
    </div>}
  </section>;
}
