"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Movie = { id: string; slug: string; titleMn: string | null; titleEn: string; year: number | null; posterUrl: string | null; createdAt: string | Date };
type Page = { items: Movie[]; nextCursor: string | null };
function Poster({ movie }: { movie: Movie }) {
  return <div className="poster-empty relative aspect-[2/3] overflow-hidden rounded-lg border border-white/10">
    {movie.posterUrl ? <img src={movie.posterUrl} alt={movie.titleMn || movie.titleEn} loading="lazy" className="absolute inset-0 h-full w-full object-cover"/> :
      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#40151b] via-[#191319] to-[#08090c] p-4 text-center"><span className="line-clamp-4 text-sm font-bold text-white/80">{movie.titleMn || movie.titleEn}</span></div>}
    {movie.year && <span className="absolute right-2 top-2 rounded bg-black/80 px-2 py-1 text-[11px] font-semibold">{movie.year}</span>}
  </div>;
}
export default function MovieGrid({ initial }: { initial: Page }) {
  const [items, setItems] = useState(initial.items);
  const [cursor, setCursor] = useState(initial.nextCursor);
  const [busy, setBusy] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!cursor) return;
    const node = sentinel.current;
    if (!node) return;
    const observer = new IntersectionObserver(async entries => {
      if (!entries[0]?.isIntersecting || busy || !cursor) return;
      setBusy(true);
      try {
        const response = await fetch(`/api/movies?cursor=${encodeURIComponent(cursor)}`);
        if (!response.ok) throw new Error("Page load failed");
        const data = await response.json() as Page;
        setItems(current => [...current, ...data.items]);
        setCursor(data.nextCursor);
      } finally { setBusy(false); }
    }, { rootMargin: "450px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [cursor, busy]);
  return <><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
    {items.map(movie => <Link key={movie.id} href={`/kino/${movie.slug}`} className="group min-w-0">
      <Poster movie={movie}/>
      <h2 className="mt-2 line-clamp-2 text-sm font-semibold group-hover:text-[#e50914]">{movie.titleMn || movie.titleEn}</h2>
      <p className="mt-1 text-xs text-white/40">{movie.year || "—"}</p>
    </Link>)}
  </div><div ref={sentinel} className="flex min-h-20 items-center justify-center text-xs text-white/40">{busy ? "Ачаалж байна..." : cursor ? "" : items.length ? "Бүх кино ачааллаа." : "Одоогоор кино нэмэгдээгүй байна."}</div></>;
}
