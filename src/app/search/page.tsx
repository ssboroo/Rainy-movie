import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { MovieStatus } from "@prisma/client";
import MoviePoster from "@/components/movie-poster";
export const revalidate = 900;
export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const query = q.trim().slice(0, 100);
  const movies = query ? await prisma.$queryRaw<Array<{ id: string; tmdbId: number; slug: string; titleMn: string | null; titleEn: string; year: number | null }>>`
    SELECT "id", "tmdbId", "slug", "titleMn", "titleEn", "year"
    FROM "Movie"
    WHERE "status" = 'live' AND (
      to_tsvector('simple', coalesce("titleMn", '') || ' ' || "titleEn") @@ plainto_tsquery('simple', ${query})
      OR "titleMn" ILIKE ${"%" + query + "%"} OR "titleEn" ILIKE ${"%" + query + "%"}
    )
    ORDER BY ts_rank(to_tsvector('simple', coalesce("titleMn", '') || ' ' || "titleEn"), plainto_tsquery('simple', ${query})) DESC, "createdAt" DESC
    LIMIT 100
  ` : [];
  return <main className="mx-auto min-h-screen max-w-[1440px] px-4 py-10 md:px-8"><Link href="/" className="text-sm text-white/45">← Нүүр</Link><h1 className="mb-6 mt-5 text-3xl font-black">Кино хайх</h1><form action="/search" className="mb-8 flex max-w-2xl gap-2"><input name="q" defaultValue={query} placeholder="Монгол эсвэл англи нэр..." className="min-w-0 flex-1 rounded-lg border border-white/15 bg-[#111319] px-4 py-3 text-sm outline-none focus:border-[#e50914]"/><button className="rounded-lg bg-[#e50914] px-5 text-sm font-bold">Хайх</button></form>{query && <p className="mb-4 text-sm text-white/45">“{query}” хайлтын {movies.length} үр дүн</p>}<div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">{movies.map(movie => <Link key={movie.id} href={`/kino/${movie.slug}`} className="group"><MoviePoster tmdbId={movie.tmdbId} title={movie.titleMn || movie.titleEn}/><h2 className="mt-2 line-clamp-2 text-sm font-semibold group-hover:text-[#e50914]">{movie.titleMn || movie.titleEn}</h2><p className="mt-1 text-xs text-white/40">{movie.year || "—"}</p></Link>)}</div>{query && movies.length===0 && <p className="py-16 text-center text-sm text-white/40">Илэрц олдсонгүй.</p>}</main>;
}
