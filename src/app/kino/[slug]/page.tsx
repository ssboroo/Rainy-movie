import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { UserRound } from "lucide-react";
import { MovieStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import FullscreenPlayer from "@/components/fullscreen-player";
import MoviePlayer from "@/components/movie-player";
import ViewCounter from "@/components/view-counter";
import MovieSynopsis from "@/components/movie-synopsis";
import MoviePoster from "@/components/movie-poster";

export const revalidate = 900;

const getMovie = cache((slug: string) => prisma.movie.findFirst({ where: { slug, status: MovieStatus.live } }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const movie = await getMovie((await params).slug);
  if (!movie) return { robots: { index: false } };
  return {
    title: movie.year ? `${movie.titleEn} (${movie.year}) | KINOMON` : `${movie.titleEn} | KINOMON`,
    description: (movie.descMn || movie.descEn)?.slice(0, 170),
    alternates: { canonical: `/kino/${encodeURIComponent(movie.slug)}` }
  };
}

function mediaUrl(template: string | undefined, tmdbId: number) {
  if (!template?.includes("{id}")) return null;
  try {
    const url = new URL(template.replaceAll("{id}", String(tmdbId)));
    return url.protocol === "https:" ? url.href : null;
  } catch { return null; }
}

export default async function MoviePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const movie = await getMovie(slug);
  if (!movie) notFound();
  const title = movie.titleEn;
  const cast = Array.isArray(movie.cast) ? movie.cast.flatMap(person => {
    if (!person || typeof person !== "object" || Array.isArray(person) || typeof person.name !== "string") return [];
    return [{ id: String(person.id), name: person.name, role: typeof person.character === "string" ? person.character : "",
      image: typeof person.image === "string" && person.image.startsWith("https://image.tmdb.org/") ? person.image : null }];
  }) : [];
  const video = mediaUrl(process.env.AUTHORIZED_VIDEO_TEMPLATE, movie.tmdbId);
  const subtitle = movie.subtitleVtt ? `/api/subtitles/${encodeURIComponent(movie.slug)}` : null;

  return <main className="min-h-screen pb-12">
    <ViewCounter slug={movie.slug}/>
    <section className="relative isolate overflow-hidden">
      {movie.backdropUrl && <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={movie.backdropUrl} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-55"/>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#08090c] via-[#08090c]/85 to-[#08090c]/40"/>
      </>}
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
        <Link href="/" className="text-sm font-extrabold tracking-widest">KINO<span className="text-[#ff363e]">MON</span></Link>
        <div className="mt-8 grid items-end gap-6 sm:grid-cols-[170px_1fr] md:grid-cols-[230px_1fr] md:gap-10">
          <div className="w-32 sm:w-full"><MoviePoster posterUrl={movie.posterUrl} title={title}/></div>
          <div>
            <h1 className="text-3xl font-extrabold md:text-5xl">{title}</h1>
            <div className="mt-4 flex flex-wrap gap-3 text-sm text-white/80">
              {movie.year && <span>{movie.year}</span>}
              {movie.runtime && <span>{movie.runtime} мин</span>}
              {movie.rating !== null && <span className="font-bold text-amber-300">TMDB {movie.rating.toFixed(1)} / 10</span>}
              {movie.quality && <span>{movie.quality}</span>}
            </div>
            {movie.genres.length > 0 && <ul className="mt-4 flex flex-wrap gap-2">{movie.genres.map(genre =>
              <li key={genre} className="rounded-full border border-white/20 px-3 py-1 text-xs">{genre}</li>)}</ul>}
            <MovieSynopsis key={movie.slug} slug={movie.slug} english={movie.descEn} mongolian={movie.descMn}
              inline={Boolean(process.env.GOOGLE_TRANSLATE_SCRIPT_URL && process.env.GOOGLE_TRANSLATE_SCRIPT_TOKEN)}/>
            {movie.directors.length > 0 && <p className="mt-4 text-sm text-white/70"><strong className="text-white">Найруулагч</strong> · {movie.directors.join(", ")}</p>}
          </div>
        </div>
      </div>
    </section>
    <div className="mx-auto max-w-6xl px-4 md:px-8">
      <div className="mt-6">
        {video ? (
          <FullscreenPlayer><video controls playsInline preload="metadata"
            src={video} aria-label={title} className="h-full w-full bg-black object-contain">
            {subtitle && <track kind="subtitles" src={subtitle} srcLang="mn" label="Монгол" default/>}
          </video></FullscreenPlayer>
        ) : <MoviePlayer tmdbId={movie.tmdbId} embedUrl={movie.embedUrl} title={title}/>}
      </div>
      {cast.length > 0 && <section className="mt-10">
        <h2 className="mb-4 text-xl font-extrabold">Жүжигчид</h2>
        <ul className="flex gap-3 overflow-x-auto pb-3">
          {cast.map((person, index) => <li key={`${person.id}-${index}`} className="w-32 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#111319]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {person.image ? <img src={person.image} alt="" loading="lazy" className="aspect-[2/3] w-full object-cover"/> :
              <div className="grid aspect-[2/3] place-items-center bg-white/5 text-white/30"><UserRound aria-hidden="true"/></div>}
            <div className="p-2.5"><p className="text-sm font-bold">{person.name}</p><p className="mt-1 text-xs text-white/55">{person.role}</p></div>
          </li>)}
        </ul>
      </section>}
      {movie.descSource && <p className="mt-6 text-xs text-white/50">Эх сурвалж · <a href={movie.descSource} target="_blank" rel="noreferrer" className="underline">TMDB</a></p>}
    </div>
  </main>;
}
