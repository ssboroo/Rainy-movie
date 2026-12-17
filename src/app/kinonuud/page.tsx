import Link from "next/link";
import MoviePoster from "@/components/movie-poster";
import { catalogYear, catalogYears } from "@/lib/catalog-year";
import { movieGenres } from "@/lib/movie-genres";
import { prisma } from "@/lib/prisma";

const pageSize = 36;

export default async function MoviesPage({ searchParams }: { searchParams: Promise<{ genre?: string; page?: string; year?: string }> }) {
  const search = await searchParams;
  const genre = typeof search.genre === "string" && Object.hasOwn(movieGenres, search.genre) ? search.genre : "";
  const year = catalogYear(search.year);
  const requested = Number(search.page ?? 1);
  const page = Number.isSafeInteger(requested) && requested > 0 ? Math.min(requested, 10_000) : 1;
  const movies = await prisma.movie.findMany({
    where: { status: "live", year, ...(genre ? { genres: { has: movieGenres[genre] } } : {}) },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * pageSize, take: pageSize + 1,
    select: { id: true, titleEn: true, slug: true, tmdbId: true, year: true, posterUrl: true }
  });
  function pageLink(next: number) {
    return `/kinonuud?page=${next}${genre ? `&genre=${genre}` : ""}${year ? `&year=${year}` : ""}`;
  }

  return <main className="mx-auto min-h-screen max-w-[1440px] px-4 py-8 md:px-8">
    <h1 className="text-3xl font-extrabold">{genre ? movieGenres[genre] : "Бүх кино"}</h1>
    <form action="/kinonuud" className="my-6 flex flex-wrap items-end gap-3 rounded-xl border border-white/10 bg-[#111319] p-4">
      <label className="grid gap-1.5 text-sm" htmlFor="movie-genre">Төрөл</label>
      <select id="movie-genre" name="genre" defaultValue={genre} className="rounded-lg border border-white/15 bg-[#08090c] p-2.5 text-sm">
        <option value="">Бүх төрөл</option>
        {Object.entries(movieGenres).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
      </select>
      <label className="grid gap-1.5 text-sm" htmlFor="movie-year">Он</label>
      <select id="movie-year" name="year" defaultValue={year ?? ""} className="rounded-lg border border-white/15 bg-[#08090c] p-2.5 text-sm">
        <option value="">Бүх он</option>
        {catalogYears.map(value => <option key={value} value={value}>{value}</option>)}
      </select>
      <button className="rounded-lg bg-[#e50914] px-5 py-2.5 text-sm font-bold">Шүүх</button>
      {(genre || year) && <Link href="/kinonuud" className="px-2 py-2.5 text-sm text-white/70">Шүүлт цэвэрлэх</Link>}
    </form>
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {movies.slice(0, pageSize).map(movie => <li key={movie.id}><Link href={`/kino/${movie.slug}`} className="group block">
        <MoviePoster posterUrl={movie.posterUrl} title={movie.titleEn} year={movie.year}/>
        <h2 className="mt-2 line-clamp-2 text-sm font-bold group-hover:text-red-400">{movie.titleEn}</h2>
      </Link></li>)}
    </ul>
    {!movies.length && <p className="py-10 text-white/70">Энэ хуудсанд кино олдсонгүй.</p>}
    <nav aria-label="Киноны хуудас" className="mt-8 flex items-center justify-center gap-5 text-sm">
      {page > 1 && <Link href={pageLink(page - 1)}>← Өмнөх</Link>}
      <span>{page}-р хуудас</span>
      {movies.length > pageSize && page < 10_000 && <Link href={pageLink(page + 1)}>Дараах →</Link>}
    </nav>
  </main>;
}
