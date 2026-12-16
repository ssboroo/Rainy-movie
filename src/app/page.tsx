import Link from "next/link";
import { Coffee } from "lucide-react";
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
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#08090c]/90 backdrop-blur-xl"><div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-3 md:px-8">
      <Link href="/" className="text-xl font-black tracking-[.16em]">KINO<span className="text-[#e50914]">MON</span></Link>
      <nav className="flex min-w-0 flex-wrap items-center justify-end gap-x-2 gap-y-1 text-xs text-white/75 sm:gap-x-4 sm:text-sm">
        <Link href="/">Нүүр</Link>
        <a href="#coffee-support" className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#e50914] px-2.5 py-1.5 text-xs font-extrabold text-white shadow-[0_2px_14px_#e509144d] hover:bg-[#bc0810] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-3.5 sm:py-2 sm:text-sm">
          <Coffee size={15} aria-hidden="true"/> Кофе авч өгөх
        </a>
        <Link href="/iluu-uzsen">Их үзсэн</Link>
        <Link href="/search">Хайлт</Link>
      </nav>
    </div></header>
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
