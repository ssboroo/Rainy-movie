import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { MovieStatus } from "@prisma/client";
import MovieHero from "@/components/movie-hero";
import MovieGrid from "@/components/movie-grid";
import MoviePoster from "@/components/movie-poster";
import { getLiveMovies } from "@/lib/movies";

export const dynamic = "force-dynamic";
export default async function HomePage() {
  const [page, popular, featured] = await Promise.all([
    getLiveMovies(),
    prisma.movie.findMany({ where: { status: MovieStatus.live }, orderBy: [{ views: "desc" }, { createdAt: "desc" }], take: 6, select: { id: true, tmdbId: true, slug: true, titleMn: true, titleEn: true, year: true } }),
    prisma.movie.findMany({
      where: { status: MovieStatus.live, backdropUrl: { not: null } },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 6,
      select: { slug: true, titleEn: true, titleMn: true, descMn: true, backdropUrl: true, year: true, genres: true }
    })
  ]);
  const slides = featured.flatMap(movie => movie.backdropUrl ? [{
    slug: movie.slug, title: movie.titleEn, image: movie.backdropUrl,
    description: movie.descMn, year: movie.year, genres: movie.genres
  }] : []);
  return <main className="min-h-screen pb-20">
    <MovieHero slides={slides}/>
    <div className="mx-auto max-w-[1440px] px-4 py-7 md:px-8">
      {!slides.length && <h1 className="mb-5 text-4xl font-extrabold">Киноны сан</h1>}
      <form action="/search" className="flex max-w-xl gap-2">
        <input name="q" aria-label="Киноны нэр" placeholder="Киноны нэрээр хайх" className="min-w-0 flex-1 rounded-lg border border-white/15 bg-[#111319] px-4 py-3 text-sm outline-none focus:border-[#e50914]"/>
        <button className="rounded-lg bg-[#e50914] px-5 text-sm font-bold">Хайх</button>
      </form>
    </div>
    {popular.length > 0 && <section className="mx-auto max-w-[1440px] px-4 md:px-8"><div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold">Их үзсэн</h2><Link href="/iluu-uzsen" className="text-xs text-white/45 hover:text-white">Бүгдийг үзэх</Link></div><div className="grid grid-cols-3 gap-3 sm:grid-cols-6">{popular.map(movie => <Link key={movie.id} href={`/kino/${movie.slug}`} className="group min-w-0"><MoviePoster tmdbId={movie.tmdbId} title={movie.titleEn}/><p className="mt-2 line-clamp-2 text-xs font-semibold group-hover:text-[#e50914]">{movie.titleEn}</p></Link>)}</div></section>}
    <section className="mx-auto mt-14 max-w-[1440px] px-4 md:px-8"><div className="mb-6"><h2 className="mt-2 text-2xl font-black md:text-3xl">Шинээр нэмэгдсэн кино</h2></div><MovieGrid initial={page}/></section>
  </main>;
}
