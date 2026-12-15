import type { Catalog, Movie } from "@/lib/types";

const BASE = process.env.CINEMETA_BASE_URL || "https://cinemeta-catalogs.strem.io";
const FALLBACK: Movie[] = [
  { id: "tt0111161", imdb_id: "tt0111161", title: "The Shawshank Redemption", year: 1994, overview: "Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.", poster: "https://images.metahub.space/poster/medium/tt0111161/img", background: "https://images.metahub.space/background/medium/tt0111161/img", rating: 9.3, genres: ["Drama"], type: "movie" },
  { id: "tt0068646", imdb_id: "tt0068646", title: "The Godfather", year: 1972, overview: "The aging patriarch of an organized crime dynasty transfers control to his reluctant son.", poster: "https://images.metahub.space/poster/medium/tt0068646/img", background: "https://images.metahub.space/background/medium/tt0068646/img", rating: 9.2, genres: ["Crime", "Drama"], type: "movie" },
  { id: "tt0468569", imdb_id: "tt0468569", title: "The Dark Knight", year: 2008, overview: "Batman faces a new threat that pushes Gotham into chaos.", poster: "https://images.metahub.space/poster/medium/tt0468569/img", background: "https://images.metahub.space/background/medium/tt0468569/img", rating: 9.0, genres: ["Action", "Crime"], type: "movie" },
  { id: "tt1375666", imdb_id: "tt1375666", title: "Inception", year: 2010, overview: "A skilled thief enters dreams to steal secrets and is offered a chance at redemption.", poster: "https://images.metahub.space/poster/medium/tt1375666/img", background: "https://images.metahub.space/background/medium/tt1375666/img", rating: 8.8, genres: ["Sci-Fi", "Action"], type: "movie" },
  { id: "tt0133093", imdb_id: "tt0133093", title: "The Matrix", year: 1999, overview: "A computer hacker discovers the nature of reality and his role in the war against its controllers.", poster: "https://images.metahub.space/poster/medium/tt0133093/img", background: "https://images.metahub.space/background/medium/tt0133093/img", rating: 8.7, genres: ["Sci-Fi", "Action"], type: "movie" }
];

function mapMeta(item: Record<string, unknown>, type: "movie" | "series"): Movie {
  const imdb = String(item.imdb_id || item.id || "");
  return {
    id: imdb, imdb_id: imdb, title: String(item.name || item.title || "Untitled"),
    original_title: String(item.name || item.title || ""),
    year: Number(String(item.releaseInfo || item.year || "").slice(0, 4)) || undefined,
    overview: String(item.description || ""),
    poster: typeof item.poster === "string" ? item.poster : undefined,
    background: typeof item.background === "string" ? item.background : undefined,
    rating: Number(item.imdbRating) || undefined,
    genres: Array.isArray(item.genres) ? item.genres.map(String) : [],
    type
  };
}

export async function getCatalog(kind = "top", type: "movie" | "series" = "movie"): Promise<Catalog> {
  const catalogId = kind === "popular" ? "top" : kind;
  try {
    const response = await fetch(`${BASE}/${type}/${catalogId}.json`, { next: { revalidate: 3600 } });
    if (!response.ok) throw new Error("Catalog provider unavailable");
    const json = await response.json() as { metas?: Record<string, unknown>[] };
    const movies = (json.metas || []).map(item => mapMeta(item, type)).filter(item => item.id);
    return { title: kind === "popular" ? "Эрэлттэй" : "Киноны сан", movies: movies.length ? movies : FALLBACK };
  } catch {
    return { title: "Киноны сан", movies: FALLBACK };
  }
}

export async function searchMovies(query: string): Promise<Movie[]> {
  const q = query.trim();
  if (!q) return [];
  try {
    const response = await fetch(`https://v3-cinemeta.strem.io/catalog/movie/top/search=${encodeURIComponent(q)}.json`, { next: { revalidate: 300 } });
    if (!response.ok) return [];
    const json = await response.json() as { metas?: Record<string, unknown>[] };
    return (json.metas || []).map(item => mapMeta(item, "movie"));
  } catch { return []; }
}

export async function getMovie(id: string, type: "movie" | "series" = "movie"): Promise<Movie | null> {
  try {
    const response = await fetch(`https://v3-cinemeta.strem.io/meta/${type}/${encodeURIComponent(id)}.json`, { next: { revalidate: 3600 } });
    if (!response.ok) return null;
    const json = await response.json() as { meta?: Record<string, unknown> };
    return json.meta ? mapMeta(json.meta, type) : null;
  } catch { return null; }
}
