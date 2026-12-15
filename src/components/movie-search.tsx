"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, LoaderCircle } from "lucide-react";
import type { Movie } from "@/lib/types";

export default function MovieSearch() {
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!query.trim()) { setMovies([]); return; }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal: controller.signal });
        const data = await response.json();
        setMovies(data.movies || []);
      } catch { if (!controller.signal.aborted) setMovies([]); }
      finally { if (!controller.signal.aborted) setLoading(false); }
    }, 350);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query]);
  return <div className="container py-14">
    <Link href="/" className="text-sm text-white/50 hover:text-white">← Нүүр хуудас</Link>
    <h1 className="mt-10 text-4xl font-black">Кино хайх</h1>
    <div className="mt-8 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#111319] px-5 py-4 focus-within:border-[#d6ad68]/60"><Search className="text-[#d6ad68]"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Киноны нэрээр хайх..." className="w-full bg-transparent text-lg outline-none placeholder:text-white/30"/>{loading && <LoaderCircle className="animate-spin text-white/40"/>}</div>
    {query.trim() && <p className="mt-6 text-sm text-white/45">{movies.length} үр дүн</p>}
    <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
      {movies.map(movie=><Link key={movie.id} href={`/movie/${movie.id}`} className="movie-card group"><div className="poster rounded-xl border border-white/10"><img src={movie.poster || ""} alt={movie.title}/></div><h2 className="mt-3 truncate text-sm font-semibold group-hover:text-[#d6ad68]">{movie.title}</h2><p className="mt-1 text-xs text-white/45">{movie.year || "—"}</p></Link>)}
    </div>
    {!query.trim() && <p className="mt-12 text-center text-sm text-white/35">Киноны нэрээ оруулж хайна уу.</p>}
    {query.trim() && !loading && movies.length===0 && <p className="mt-12 text-center text-sm text-white/35">Үр дүн олдсонгүй. Өөр нэрээр хайж үзнэ үү.</p>}
  </div>;
}
