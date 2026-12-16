import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { MovieStatus } from "@prisma/client";
import MovieGrid from "@/components/movie-grid";
import MoviePoster from "@/components/movie-poster";
import { getLiveMovies } from "@/lib/movies";

export const revalidate = 900;
export default async function HomePage() {
  const [page, popular] = await Promise.all([
    getLiveMovies(),
    prisma.movie.findMany({ where: { status: MovieStatus.live }, orderBy: [{ views: "desc" }, { createdAt: "desc" }], take: 6, select: { id: true, tmdbId: true, slug: true, titleMn: true, titleEn: true, year: true } })
  ]);
  return <main className="min-h-screen pb-20">
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#08090c]/90 backdrop-blur-xl"><div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 md:px-8">
      <Link href="/" className="text-xl font-black tracking-[.16em]">RAINY <span className="text-[#e50914]">MOVIE</span></Link>
      <nav className="flex items-center gap-4 text-sm text-white/65"><Link href="/">Нүүр</Link><Link href="/iluu-uzsen">Их үзсэн</Link><Link href="/search">Хайлт</Link></nav>
    </div></header>
    <section className="mx-auto max-w-[1440px] px-4 pb-10 pt-12 md:px-8 md:pt-20">
      <p className="text-xs font-bold tracking-[.3em] text-[#e50914]">RAINY MOVIE LIBRARY</p>
      <h1 className="mt-4 max-w-3xl text-4xl font-black leading-tight md:text-6xl">Киноны ертөнцөө <span className="text-[#e50914]">нээ.</span></h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-white/55">Монгол хэл дээрх киноны мэдээлэл, шинээр нэмэгдсэн бүтээлүүд нэг дор.</p>
      <form action="/search" className="mt-7 flex max-w-xl gap-2"><input name="q" placeholder="Киноны нэрээр хайх..." className="min-w-0 flex-1 rounded-lg border border-white/15 bg-[#111319] px-4 py-3 text-sm outline-none focus:border-[#e50914]"/><button className="rounded-lg bg-[#e50914] px-5 text-sm font-bold">Хайх</button></form>
    </section>
    {popular.length > 0 && <section className="mx-auto max-w-[1440px] px-4 md:px-8"><div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold">Их үзсэн</h2><Link href="/iluu-uzsen" className="text-xs text-white/45 hover:text-white">Бүгдийг үзэх</Link></div><div className="grid grid-cols-3 gap-3 sm:grid-cols-6">{popular.map(movie => <Link key={movie.id} href={`/kino/${movie.slug}`} className="group min-w-0">{movie.posterUrl ? <MoviePoster tmdbId={movie.tmdbId} title={movie.titleMn || movie.titleEn}/> : <div className="poster-empty flex aspect-[2/3] items-center justify-center rounded-lg p-3 text-center text-xs">{movie.titleMn || movie.titleEn}</div>}<p className="mt-2 line-clamp-2 text-xs font-semibold group-hover:text-[#e50914]">{movie.titleMn || movie.titleEn}</p></Link>)}</div></section>}
    <section className="mx-auto mt-14 max-w-[1440px] px-4 md:px-8"><div className="mb-6"><p className="text-[10px] font-bold tracking-[.25em] text-[#e50914]">CATALOG</p><h2 className="mt-2 text-2xl font-black md:text-3xl">Шинээр нэмэгдсэн кино</h2></div><MovieGrid initial={page}/></section>
  </main>;
}
