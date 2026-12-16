const api = "https://api.themoviedb.org/3";

export const seriesGenres = {
  10759: "Тулаант ба адал явдал", 16: "Хүүхэлдэйн", 35: "Инээдмийн", 80: "Гэмт хэрэг",
  18: "Драм", 10751: "Гэр бүлийн", 10762: "Хүүхдийн", 9648: "Нууцлаг",
  10765: "Уран зөгнөлт", 10766: "Савангийн дуурь", 10768: "Дайн ба улс төр", 37: "Вестерн"
};
export const showGenres = { 10764: "Реалити", 10767: "Ярилцлага", 99: "Баримтат", 10763: "Мэдээ" };
export const tvCountries = {
  US: "АНУ", GB: "Их Британи", KR: "Өмнөд Солонгос", JP: "Япон",
  CN: "Хятад", TH: "Тайланд", TR: "Турк", IN: "Энэтхэг", MN: "Монгол"
};

export type TvEntry = {
  id: number; name: string; poster_path: string | null; backdrop_path: string | null;
  overview: string; first_air_date: string; origin_country: string[]; vote_average: number;
  seasons?: { season_number: number; name: string; episode_count: number }[];
  number_of_seasons?: number; number_of_episodes?: number; genres?: { id: number; name: string }[];
};

type DiscoverResult = { results: TvEntry[]; total_pages: number };

async function tmdb<T>(path: string, params: Record<string, string> = {}): Promise<T | null> {
  const token = process.env.TMDB_API_READ_ACCESS_TOKEN || process.env.TMDB_TOKEN;
  const key = process.env.TMDB_API_KEY;
  if (!token && !key) throw new Error("TMDB credentials unavailable");
  const url = new URL(api + path);
  url.search = new URLSearchParams({ language: "en-US", ...params }).toString();
  if (key && !token) url.searchParams.set("api_key", key);
  const response = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    next: { revalidate: 1800 }, signal: AbortSignal.timeout(8000)
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`TMDB HTTP ${response.status}`);
  return response.json() as Promise<T>;
}

export async function discoverTv(kind: "series" | "show", input: { genre: string; country: string; page: number; sort: string; year?: number }) {
  const shows = Object.keys(showGenres).join("|");
  return tmdb<DiscoverResult>("/discover/tv", {
    include_adult: "false", include_null_first_air_dates: "false",
    page: String(input.page), sort_by: input.sort === "latest" ? "first_air_date.desc" : "popularity.desc",
    ...(input.year ? { first_air_date_year: String(input.year) } : {}),
    ...(input.country ? { with_origin_country: input.country } : {}),
    ...(input.genre ? { with_genres: input.genre } : {}),
    ...(kind === "show" && !input.genre ? { with_genres: shows } : {}),
    ...(kind === "series" ? { without_genres: Object.keys(showGenres).join(",") } : {})
  });
}

export function getTvDetails(id: string) {
  return tmdb<TvEntry>(`/tv/${id}`);
}

type TvSeason = { episodes: { id: number; episode_number: number; name: string; air_date?: string | null }[] };

export function getTvSeason(id: string, season: number) {
  return tmdb<TvSeason>(`/tv/${id}/season/${season}`);
}

export function tvImage(path: string | null, size: "w342" | "w780" = "w342") {
  return path && /^\/[\w.-]+$/.test(path) ? `https://image.tmdb.org/t/p/${size}${path}` : null;
}
