import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { MovieStatus } from "@prisma/client";
export const revalidate = 900;
export default async function MostViewedPage() {
  const movies = await prisma.movie.findMany({ where: { status: MovieStatus.live }, orderBy: [{ views: "desc" }, { createdAt: "desc" }], take: 100 });
  return <main className="mx-auto min-h-screen max-w-[1440px] px-4 py-10 md:px-8"><Link href="/" className="text-sm text-white/45">← Нүүр</Link><h1 className="mb-8 mt-5 text-3xl font-black">Илүү үзсэн</h1><div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">{movies.map((movie,index) => <Link key={movie.id} href={`/kino/${movie.slug}`} className="group"><div className="relative aspect-[2/3] overflow-hidden rounded-lg bg-gradient-to-br from-[#40151b] to-[#08090c]">{movie.posterUrl ? <img src={movie.posterUrl} alt={movie.titleMn || movie.titleEn} className="h-full w-full object-cover"/> : <div className="flex h-full items-center justify-center p-4 text-center text-sm">{movie.titleMn || movie.titleEn}</div>}<span className="absolute left-2 top-2 rounded bg-[#e50914] px-2 py-1 text-xs font-bold">{index+1}</span></div><h2 className="mt-2 line-clamp-2 text-sm font-semibold group-hover:text-[#e50914]">{movie.titleMn || movie.titleEn}</h2><p className="text-xs text-white/40">{movie.views.toLocaleString("mn-MN")} үзэлт</p></Link>)}</div></main>;
}
