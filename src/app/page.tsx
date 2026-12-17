import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { MovieStatus } from "@prisma/client";
import MovieHero from "@/components/movie-hero";
import HorizontalShelf from "@/components/horizontal-shelf";
import MoviePoster from "@/components/movie-poster";
import { discoverTv, tvImage } from "@/lib/tv-catalog";
import { getRecentFeaturedMovieIds } from "@/lib/catalog";
import { movieGenres } from "@/lib/movie-genres";

export const dynamic = "force-dynamic";

const cardFields = { id: true, tmdbId: true, slug: true, titleEn: true, year: true } as const;
const newest = [{ createdAt: "desc" }, { id: "desc" }] as const;
const live = { status: MovieStatus.live };

async function featuredMovies() {
  const tmdbIds = await getRecentFeaturedMovieIds();
  const fields = { slug: true, titleEn: true, descMn: true, backdropUrl: true, year: true, genres: true } as const;
  if (tmdbIds.length) {
    const matches = await prisma.movie.findMany({
      where: { ...live, tmdbId: { in: tmdbIds }, backdropUrl: { not: null } },
      select: { ...fields, ...cardFields }
    });
    const byId = new Map(matches.map(movie => [movie.tmdbId, movie]));
    const ordered = tmdbIds.flatMap(id => byId.get(id) ?? []);
    if (ordered.length) return ordered.slice(0, 16);
  }
  const year = new Date().getUTCFullYear();
  return prisma.movie.findMany({
    where: { ...live, year: { gte: year - 1, lte: year }, backdropUrl: { not: null } },
    orderBy: [{ year: "desc" }, ...newest], take: 16, select: { ...fields, ...cardFields }
  });
}

export default async function HomePage() {
  const [recent, popular, featured, categories, series, shows, movieCount, recentReleases] = await Promise.all([
    prisma.movie.findMany({ where: live, orderBy: [...newest], take: 24, select: cardFields }),
    prisma.movie.findMany({ where: live, orderBy: [{ views: "desc" }, ...newest], take: 16, select: cardFields }),
    featuredMovies(),
    Promise.all(Object.entries(movieGenres).map(async ([key, genre]) => ({
      key, genre, movies: await prisma.movie.findMany({
        where: { ...live, genres: { has: genre } }, orderBy: [...newest], take: 16, select: cardFields
      })
    }))),
    discoverTv("series", { genre: "", country: "", page: 1, sort: "popular" }).catch(() => null),
    discoverTv("show", { genre: "", country: "", page: 1, sort: "popular" }).catch(() => null),
    prisma.movie.count({ where: live }),
    Promise.all([2026, 2025].map(async year => ({
      year, movies: await prisma.movie.findMany({ where: { ...live, year }, orderBy: [...newest], take: 16, select: cardFields })
    })))
  ]);
  const movieCards = (movies: typeof recent) => movies.map(movie => <li key={movie.id}>
    <Link href={`/kino/${movie.slug}`} className="group block">
      <MoviePoster tmdbId={movie.tmdbId} title={movie.titleEn} year={movie.year}/>
      <h3 className="mt-2 line-clamp-2 text-sm font-bold group-hover:text-red-400">{movie.titleEn}</h3>
      {movie.year && <p className="mt-1 text-xs text-white/55">{movie.year}</p>}
    </Link>
  </li>);
  const slides = featured.slice(0, 6).flatMap(movie => movie.backdropUrl ? [{
    slug: movie.slug, title: movie.titleEn, image: movie.backdropUrl,
    description: movie.descMn, year: movie.year, genres: movie.genres
  }] : []);
  return <main className="min-h-screen pb-20">
    <MovieHero slides={slides}/>
    <div className="mx-auto max-w-[1440px] px-4 py-7 md:px-8">
      {!slides.length && <h1 className="mb-5 text-4xl font-extrabold">Киноны сан</h1>}
      <Link href="/kinonuud" className="mb-4 inline-flex rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-sm font-bold">Нийт {new Intl.NumberFormat("mn-MN").format(movieCount)} кино</Link>
      <form action="/search" className="flex max-w-xl gap-2">
        <input name="q" aria-label="Киноны нэр" placeholder="Киноны нэрээр хайх" className="min-w-0 flex-1 rounded-lg border border-white/15 bg-[#111319] px-4 py-3 text-sm outline-none focus:border-[#e50914]"/>
        <button className="rounded-lg bg-[#e50914] px-5 text-sm font-bold">Хайх</button>
      </form>
    </div>
    <div className="mx-auto grid max-w-[1440px] gap-9 px-4 md:px-8">
      {featured.length > 0 && <HorizontalShelf title="Тренд кино">{movieCards(featured)}</HorizontalShelf>}
      {recent.length > 0 && <HorizontalShelf title="Шинээр нэмэгдсэн кино" href="/kinonuud">{movieCards(recent)}</HorizontalShelf>}
      {recentReleases.map(({ year, movies }) => movies.length > 0 &&
        <HorizontalShelf key={year} title={`${year} оны кино`} href={`/kinonuud?year=${year}`}>{movieCards(movies)}</HorizontalShelf>)}
      {popular.length > 0 && <HorizontalShelf title="Их үзсэн" href="/iluu-uzsen">{movieCards(popular)}</HorizontalShelf>}
      {categories.map(({ key, genre, movies }) => movies.length > 0 &&
        <HorizontalShelf key={key} title={genre} href={`/kinonuud?genre=${key}`}>{movieCards(movies)}</HorizontalShelf>)}
      {([{ key: "/series", title: "Цуврал", catalog: series }, { key: "/tv-show", title: "ТВ шоу", catalog: shows }]).map(({ key, title, catalog }) =>
        Boolean(catalog?.results.length) && <HorizontalShelf key={key} title={title} href={key}>
          {catalog?.results.map(item => {
            const poster = tvImage(item.poster_path);
            return <li key={item.id}><Link href={`/series/${item.id}`} className="group block">
              <div className="grid aspect-[2/3] place-items-center overflow-hidden rounded-xl bg-[#15171d]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {poster ? <img src={poster} alt="" loading="lazy" className="h-full w-full object-cover"/> : <span className="p-3 text-sm text-white/55">{item.name}</span>}
              </div>
              <h3 className="mt-2 line-clamp-2 text-sm font-bold group-hover:text-red-400">{item.name}</h3>
            </Link></li>;
          })}
        </HorizontalShelf>)}
      {!recent.length && <p className="text-sm text-white/65">Одоогоор кино нэмэгдээгүй байна.</p>}
    </div>
  </main>;
}
