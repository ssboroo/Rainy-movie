import type { Catalog, Movie } from "@/lib/types";

const CINEMETA = process.env.CINEMETA_BASE_URL || "https://v3-cinemeta.strem.io";
const TMDB_BASE = "https://api.themoviedb.org/3";
type Kind = "movie" | "series";
type TMDBItem = Record<string, unknown> & { id?: number; title?: string; name?: string; poster_path?: string | null; backdrop_path?: string | null; overview?: string; release_date?: string; first_air_date?: string; vote_average?: number; genre_ids?: number[] };

function image(path: unknown, size = "w500"): string | undefined {
  return typeof path === "string" && path ? `https://image.tmdb.org/t/p/${size}${path}` : undefined;
}
function mapTMDB(item: TMDBItem, type: Kind): Movie {
  const title = String(type === "movie" ? item.title || item.name || "Untitled" : item.name || item.title || "Untitled");
  const date = String(type === "movie" ? item.release_date || "" : item.first_air_date || "");
  return {
    id: `tmdb-${item.id}`, tmdb_id: String(item.id || ""), title,
    original_title: String(item.original_title || item.original_name || title),
    year: Number(date.slice(0, 4)) || undefined,
    overview: String(item.overview || ""),
    poster: image(item.poster_path),
    background: image(item.backdrop_path, "original"),
    rating: Number(item.vote_average) || undefined,
    genres: Array.isArray(item.genre_ids) ? item.genre_ids.map(String) : [],
    type
  };
}
function mapCinemeta(item: Record<string, unknown>, type: Kind): Movie {
  const id = String(item.imdb_id || item.id || "");
  return { id, imdb_id: id, title: String(item.name || item.title || "Untitled"),
    original_title: String(item.name || item.title || ""), year: Number(String(item.releaseInfo || item.year || "").slice(0,4)) || undefined,
    overview: String(item.description || ""), poster: typeof item.poster === "string" ? item.poster : undefined,
    background: typeof item.background === "string" ? item.background : undefined, rating: Number(item.imdbRating) || undefined,
    genres: Array.isArray(item.genres) ? item.genres.map(String) : [], type };
}
async function tmdb(path: string, params: Record<string,string> = {}) {
  const token = process.env.TMDB_API_READ_ACCESS_TOKEN;
  const key = process.env.TMDB_API_KEY;
  if (!token && !key) return null;
  const url = new URL(`${TMDB_BASE}${path}`);
  if (key) url.searchParams.set("api_key", key);
  for (const [k,v] of Object.entries(params)) url.searchParams.set(k,v);
  const response = await fetch(url, { headers: token ? { Authorization: `Bearer ${token}` } : {}, next: { revalidate: 1800 }, signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(`TMDB request failed: ${response.status}`);
  return await response.json() as { results?: TMDBItem[]; total_pages?: number; total_results?: number; page?: number };
}
const TMDB_PATHS: Record<string,Record<Kind,string>> = {
  trending: {movie:"/trending/movie/week",series:"/trending/tv/week"},
  popular: {movie:"/movie/popular",series:"/tv/popular"},
  top_rated: {movie:"/movie/top_rated",series:"/tv/top_rated"},
  upcoming: {movie:"/movie/upcoming",series:"/tv/on_the_air"},
  now_playing: {movie:"/movie/now_playing",series:"/tv/airing_today"},
  airing_today: {movie:"/movie/now_playing",series:"/tv/airing_today"}
};
function unique(items: Movie[]) {
  const seen = new Set<string>();
  return items.filter(item => { const key=(item.imdb_id || item.tmdb_id || item.id).toLowerCase(); if(!key || seen.has(key)) return false; seen.add(key); return true; });
}
export async function getCatalog(kind = "popular", type: Kind = "movie", page = 1): Promise<Catalog> {
  const safePage = Math.min(500, Math.max(1, Math.floor(page) || 1));
  try {
    const path = TMDB_PATHS[kind]?.[type] || TMDB_PATHS.popular[type];
    const data = await tmdb(path, { page: String(safePage), language: "en-US", region: "US" });
    if (data?.results?.length) return { title: kind, movies: data.results.map(item=>mapTMDB(item,type)), page: data.page, total_pages: data.total_pages, total_results: data.total_results };
  } catch { /* Fall back to the community catalog below. */ }
  try {
    const category = kind === "trending" || kind === "popular" ? "top" : kind;
    const response = await fetch(`${CINEMETA}/${type}/${category}.json`, { next: { revalidate: 3600 } });
    if (!response.ok) throw new Error("Cinemeta unavailable");
    const json = await response.json() as { metas?: Record<string,unknown>[] };
    const movies = (json.metas || []).map(item=>mapCinemeta(item,type)).filter(item=>item.id);
    return { title: kind, movies, page: 1, total_pages: 1, total_results: movies.length };
  } catch {
    return { title: kind, movies: [], page: safePage, total_pages: 0, total_results: 0 };
  }
}
export async function searchMovies(query: string, type: Kind = "movie", page = 1): Promise<Movie[]> {
  const q=query.trim(); if(!q) return [];
  const safePage=Math.min(500,Math.max(1,Math.floor(page)||1));
  const results:Movie[]=[];
  try {
    const data=await tmdb(`/search/${type === "movie" ? "movie" : "tv"}`,{query:q,page:String(safePage),include_adult:"false",language:"en-US"});
    results.push(...(data?.results||[]).map(item=>mapTMDB(item,type)));
  } catch { /* Continue with Cinemeta. */ }
  if(safePage===1) {
    try {
      const response=await fetch(`${CINEMETA}/catalog/${type}/top/search=${encodeURIComponent(q)}.json`,{next:{revalidate:300}});
      if(response.ok){const data=await response.json() as {metas?:Record<string,unknown>[]};results.push(...(data.metas||[]).map(item=>mapCinemeta(item,type)));}
    } catch { /* Optional source. */ }
  }
  if(safePage===1 && process.env.OMDB_API_KEY) {
    try {
      const url=new URL("https://www.omdbapi.com/");
      url.searchParams.set("apikey",process.env.OMDB_API_KEY);
      url.searchParams.set("s",q);
      url.searchParams.set("type",type==="movie"?"movie":"series");
      const response=await fetch(url,{next:{revalidate:1800}});
      if(response.ok){
        const data=await response.json() as {Search?:Array<Record<string,unknown>>;Response?:string};
        for(const item of data.Search||[]){
          const imdb=String(item.imdbID||"");
          results.push({id:imdb,imdb_id:imdb,title:String(item.Title||"Untitled"),year:Number(String(item.Year||"").slice(0,4))||undefined,poster:typeof item.Poster==="string"&&item.Poster!=="N/A"?String(item.Poster):undefined,type});
        }
      }
    } catch { /* OMDb is an optional enrichment/search source. */ }
  }
  return unique(results);
}
export async function getMovie(id:string,type:Kind="movie"):Promise<Movie|null>{
  if(id.startsWith("tmdb-")){
    try{const data=await tmdb(`/${type === "movie" ? "movie" : "tv"}/${encodeURIComponent(id.slice(5))}`,{language:"en-US"});if(data)return mapTMDB(data as TMDBItem,type);}catch{return null;}
  }
  try{
    const response=await fetch(`${CINEMETA}/meta/${type}/${encodeURIComponent(id)}.json`,{next:{revalidate:3600}});
    if(!response.ok)return null;
    const json=await response.json() as {meta?:Record<string,unknown>};
    if(!json.meta)return null;
    const item=mapCinemeta(json.meta,type);
    const imdb=String(json.meta.imdb_id||id);
    if(process.env.TMDB_API_READ_ACCESS_TOKEN||process.env.TMDB_API_KEY){
      try{const found=await tmdb(`/find/${encodeURIComponent(imdb)}`,{external_source:"imdb_id",language:"en-US"});const match=(type==="movie"?found?.results:found?.results)?.[0];if(match)return {...mapTMDB(match,type),imdb_id:imdb};}catch{}
    }
    return item;
  }catch{return null;}
}

export async function getRecentFeaturedMovieIds(now = new Date()): Promise<number[]> {
  const cutoff = new Date(now.getTime() - 90 * 86400_000).toISOString().slice(0, 10);
  const today = now.toISOString().slice(0, 10);
  const sources = await Promise.allSettled([
    tmdb("/trending/movie/week", { language: "en-US" }),
    tmdb("/movie/now_playing", { page: "1", language: "en-US" }),
    tmdb("/movie/now_playing", { page: "2", language: "en-US" })
  ]);
  const ids = sources.flatMap(source => source.status === "fulfilled" ? source.value?.results ?? [] : [])
    .filter(item => !item.adult && item.backdrop_path && typeof item.id === "number"
      && item.release_date && item.release_date >= cutoff && item.release_date <= today)
    .map(item => item.id as number);
  return [...new Set(ids)];
}
