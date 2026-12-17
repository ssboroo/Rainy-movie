import type { Movie } from "@/lib/types";

const API = "https://api.vidnext.pro/v1";
const TMDB = "https://api.themoviedb.org/3";

export type VidnextItem = {
  id: number | string;
  imdb?: string;
  kind?: string;
  name: string;
  year?: number;
  quality?: string;
  updated_at?: string;
  embed?: string;
  poster?: string | null;
};
export type VidnextPage = {
  items: VidnextItem[];
  pagination?: { total_items?: number; next?: string | null; [key: string]: unknown };
};

const memoryCache = new Map<string, { expires: number; data: VidnextPage }>();
const TTL = 15 * 60 * 1000;

async function tmdbPoster(id: number | string): Promise<string | null> {
  const token = process.env.TMDB_API_READ_ACCESS_TOKEN || process.env.TMDB_TOKEN;
  if (!token) return null;
  try {
    const response = await fetch(`${TMDB}/movie/${encodeURIComponent(String(id))}`, {
      headers: { Authorization: `Bearer ${token}` },
      next: { revalidate: 3600 }
    });
    if (!response.ok) return null;
    const data = await response.json() as { poster_path?: string | null };
    return data.poster_path ? `https://image.tmdb.org/t/p/w342${data.poster_path}` : null;
  } catch { return null; }
}

async function enrich(items: VidnextItem[]): Promise<VidnextItem[]> {
  return Promise.all(items.map(async item => ({
    ...item,
    poster: item.poster || await tmdbPoster(item.id)
  })));
}

export async function getVidnextMovies(options: {
  page?: number; sort?: "added" | "popular" | "year"; year?: number; q?: string; slider?: boolean;
} = {}): Promise<VidnextPage> {
  const page = Math.max(1, Math.min(500, Math.floor(options.page || 1)));
  const sort = options.sort || "added";
  const params = new URLSearchParams({ page: String(page), limit: "24", sort, order: "desc" });
  if (options.year) params.set("year", String(options.year));
  if (options.q) params.set("q", options.q.slice(0, 100));
  if (options.slider) params.set("slider", "1");
  const key = params.toString();
  const cached = memoryCache.get(key);
  if (cached && cached.expires > Date.now()) return cached.data;

  const response = await fetch(`${API}/movies?${params}`, { next: { revalidate: 900 } });
  if (!response.ok) throw new Error(`Vidnext API error: ${response.status}`);
  const payload = await response.json() as VidnextPage;
  const data = { ...payload, items: await enrich(Array.isArray(payload.items) ? payload.items : []) };
  memoryCache.set(key, { data, expires: Date.now() + TTL });
  return data;
}

export async function getVidnextTrending(period: "day" | "week" | "month" = "week"): Promise<VidnextPage> {
  const response = await fetch(`${API}/trending/movies?period=${period}`, { next: { revalidate: 900 } });
  if (!response.ok) throw new Error(`Vidnext trending API error: ${response.status}`);
  const payload = await response.json() as VidnextPage;
  return { ...payload, items: await enrich(Array.isArray(payload.items) ? payload.items : []) };
}

export async function getVidnextShows(options: { lookup?: string; page?: number } = {}): Promise<VidnextPage> {
  const params = new URLSearchParams({ sort: "latest_episode", limit: "50", page: String(options.page ?? 1) });
  if (options.lookup) params.set("q", options.lookup);
  const response = await fetch(`${API}/shows?${params}`, { next: { revalidate: 900 }, signal: AbortSignal.timeout(6500) });
  if (!response.ok) throw new Error(`Vidnext shows API error: ${response.status}`);
  const payload = await response.json() as VidnextPage;
  return { ...payload, items: Array.isArray(payload.items) ? payload.items : [] };
}

export function toMovie(item: VidnextItem, type: "movie" | "series" = "movie"): Movie {
  return {
    id: String(item.id),
    imdb_id: item.imdb,
    title: item.name,
    year: item.year,
    poster: item.poster || undefined,
    type
  };
}

export async function getVidnextShowTemplate(id: string, name: string): Promise<string | null> {
  for (let page = 1; page <= 2; page++) {
    const result = await getVidnextShows({ lookup: name.slice(0, 100), page });
    const template = result.items.find(show => String(show.id) === id)?.embed;
    if (template?.includes("{season}") && template.includes("{episode}")) return template;
    if (!result.pagination?.next) break;
  }
  const recent = await getVidnextShows();
  const template = recent.items.find(show => String(show.id) === id)?.embed;
  return template?.includes("{season}") && template.includes("{episode}") ? template : null;
}

export function episodeEmbed(template: string | null, season: number, episode: number) {
  if (!template || !Number.isSafeInteger(season) || season < 0 || !Number.isSafeInteger(episode) || episode < 1) return null;
  const src = template.replaceAll("{season}", String(season)).replaceAll("{episode}", String(episode));
  if (!URL.canParse(src)) return null;
  const url = new URL(src);
  return url.protocol === "https:" && (url.hostname === "vidnext.pro" || url.hostname.endsWith(".vidnext.pro")) ? url.href : null;
}
