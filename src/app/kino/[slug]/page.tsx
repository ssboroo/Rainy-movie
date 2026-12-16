import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { MovieStatus } from "@prisma/client";
import MoviePlayer from "@/components/movie-player";
import ViewCounter from "@/components/view-counter";
export const revalidate = 900;
export default async function MoviePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const movie = await prisma.movie.findFirst({ where: { slug, status: MovieStatus.live } });
  if (!movie) notFound();
  return <main className="mx-auto min-h-screen max-w-6xl px-4 py-8 md:px-8">
    <ViewCounter slug={movie.slug}/>
    <Link href="/" className="text-sm text-white/45 hover:text-white">← Нүүр хуудас</Link>
    <div className="mt-7 grid gap-8 md:grid-cols-[260px_1fr]">
      <div>{movie.posterUrl ? <img src={movie.posterUrl} alt={movie.titleMn || movie.titleEn} className="w-full rounded-xl border border-white/10 object-cover"/> : <div className="poster-empty flex aspect-[2/3] items-center justify-center rounded-xl p-5 text-center font-bold">{movie.titleMn || movie.titleEn}</div>}</div>
      <div><p className="text-xs font-bold tracking-[.25em] text-[#e50914]">RAINY MOVIE</p><h1 className="mt-3 text-3xl font-black md:text-5xl">{movie.titleMn || movie.titleEn}</h1><p className="mt-2 text-sm text-white/45">{movie.titleEn} {movie.year ? `· ${movie.year}` : ""} {movie.quality ? `· ${movie.quality}` : ""}</p>
        <p className="mt-6 whitespace-pre-line text-sm leading-8 text-white/70">{movie.descMn || "Киноны тайлбар одоогоор алга."}</p>
      </div>
    </div>
    <div className="mt-10"><MoviePlayer tmdbId={movie.tmdbId} embedUrl={movie.embedUrl} title={movie.titleMn || movie.titleEn}/></div>
    {movie.descSource && <p className="mt-4 text-xs text-white/35">Мэдээллийн эх сурвалж: <a href={movie.descSource} target="_blank" rel="noreferrer" className="underline">Wikipedia</a></p>}
  </main>;
}
