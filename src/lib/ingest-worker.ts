import { createHash } from "node:crypto";
import { MovieStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getTranslationModel } from "@/lib/translation-model";

const VIDNEXT = "https://api.vidnext.pro/v1";
const TMDB = "https://api.themoviedb.org/3";
const TMDB_IMAGE = "https://image.tmdb.org/t/p/w500";
const USER_AGENT = process.env.INGEST_USER_AGENT || "KINOMON/1.0 (metadata-ingest; contact: admin@rainy.studio)";
type FeedItem = { id: number | string; imdb?: string; name: string; year?: number; quality?: string; embed?: string; updated_at?: string };
const METADATA_VERSION = "kinomon-v4";
const genreNames: Record<number, string> = {
  28: "Тулаант", 12: "Адал явдалт", 16: "Хүүхэлдэйн", 35: "Инээдмийн",
  80: "Гэмт хэрэг", 99: "Баримтат", 18: "Драм", 10751: "Гэр бүлийн",
  14: "Уран зөгнөлт", 36: "Түүхэн", 27: "Аймшгийн", 10402: "Хөгжимт",
  9648: "Нууцлаг", 10749: "Хайр дурлал", 878: "Шинжлэх ухааны уран зөгнөл",
  10770: "Телевизийн кино", 53: "Түгшүүрт", 10752: "Дайны", 37: "Вестерн"
};
type TMDBMovie = { id: number; title?: string; original_title?: string; overview?: string; release_date?: string; poster_path?: string | null;
  backdrop_path?: string | null;
  runtime?: number;
  vote_average?: number;
  vote_count?: number;
  genres?: { id: number; name: string }[];
  translations?: { translations?: { iso_639_1: string; data?: { overview?: string } }[] };
  credits?: {
    crew?: { job: string; name: string }[];
    cast?: { id: number; name: string; character: string; profile_path: string | null }[];
  };
};
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const hashText = (text: string) => createHash("sha256").update(text.trim()).digest("hex");

function allowedEmbed(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && (url.hostname === "vidnext.pro" || url.hostname.endsWith(".vidnext.pro"));
  } catch { return false; }
}
const slugify = (text: string, id: number) => {
  const base = text.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "movie";
  return `${base}-${id}`;
};

async function fetchWithBackoff(url: string, headers: Record<string, string> = {}, attempts = 5): Promise<Response> {
  for (let attempt = 0; attempt < attempts; attempt++) {
    const response = await fetch(url, { headers: { "User-Agent": USER_AGENT, Accept: "application/json", ...headers }, signal: AbortSignal.timeout(15000) });
    if (response.status !== 429) return response;
    const retryAfter = Number(response.headers.get("retry-after") || 0);
    await sleep(retryAfter > 0 ? Math.min(5000, retryAfter * 1000) : Math.min(30000, 1000 * 2 ** attempt));
  }
  throw new Error("Upstream rate limit: retry budget exhausted");
}

async function fetchTMDBMovie(tmdbId: number): Promise<TMDBMovie | null> {
  const key = process.env.TMDB_API_KEY;
  const token = process.env.TMDB_API_READ_ACCESS_TOKEN;
  if (!key && !token) throw new Error("TMDB_API_KEY or TMDB_API_READ_ACCESS_TOKEN is required");
  const url = new URL(`${TMDB}/movie/${tmdbId}`);
  url.searchParams.set("language", "en-US");
  url.searchParams.set("append_to_response", "credits,translations");
  if (key) url.searchParams.set("api_key", key);
  const response = await fetchWithBackoff(url.toString(), token ? { Authorization: `Bearer ${token}` } : {});
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`TMDB request failed: ${response.status}`);
  const movie = await response.json() as TMDBMovie;
  if (!movie.id || !movie.title?.trim()) return null;
  return movie;
}

async function translatePublicSynopsis(text: string) {
  const parts: string[] = [];
  let segment = "";
  for (const word of text.split(/\s+/u)) {
    const next = segment ? `${segment} ${word}` : word;
    if (Buffer.byteLength(next) > 475) {
      if (!segment || Buffer.byteLength(word) > 475) throw new Error("Translation segment is too large");
      parts.push(segment);
      segment = word;
    } else {
      segment = next;
    }
  }
  if (segment) parts.push(segment);

  const translated: string[] = [];
  for (const part of parts) {
    const url = new URL("https://api.mymemory.translated.net/get");
    url.search = new URLSearchParams({ q: part, langpair: "en|mn" }).toString();
    const response = await fetch(url, { signal: AbortSignal.timeout(7000) });
    if (!response.ok) throw new Error(`Translation failed: HTTP ${response.status}`);
    const result = await response.json() as { responseStatus?: number; responseData?: { translatedText?: string } };
    if (Number(result.responseStatus) !== 200) throw new Error(`Translation failed: HTTP ${Number(result.responseStatus) || 502}`);
    const value = result.responseData?.translatedText?.trim();
    if (!value || !/[А-Яа-яЁёӨөҮү]/u.test(value)) throw new Error("Translation provider returned invalid Mongolian text");
    translated.push(value);
  }
  return translated.join(" ");
}

async function translateSynopsis(text: string): Promise<string> {
  const normalized = text.trim();
  if (!normalized) throw new Error("Cannot translate empty text");
  const hash = hashText(METADATA_VERSION + ":" + "synopsis:" + getTranslationModel() + ":" + normalized);
  const cached = await prisma.translationCache.findUnique({ where: { hash } });
  if (cached) return cached.targetText;

  const endpoint = process.env.TRANSLATE_API_URL;
  const apiKey = process.env.TRANSLATE_API_KEY;
  if (!endpoint || !apiKey) throw new Error("TRANSLATE_API_URL and TRANSLATE_API_KEY are required");

  const url = new URL(endpoint);
  const isCloudflare = url.hostname === "api.cloudflare.com";
  const model = getTranslationModel();
  const messages = [
    { role: "system", content: "You are a native Mongolian film editor. Translate the complete film synopsis into natural contemporary Mongolian Cyrillic (Khalkha), preserving every factual detail and name. Avoid Russian and English filler. Return only the finished Mongolian text." },
    { role: "user", content: JSON.stringify({ text: normalized }) }
  ];
  const isOpenRouter = url.hostname === "openrouter.ai";
  const isChatCompletions = isOpenRouter || url.pathname.replace(/\/$/, "").endsWith("/chat/completions");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "User-Agent": USER_AGENT,
    Authorization: `Bearer ${apiKey}`
  };
  if (isOpenRouter) {
    headers["HTTP-Referer"] = process.env.NEXT_PUBLIC_SITE_URL || "https://rainy.studio";
    headers["X-Title"] = "KINOMON";
  }

  let translated: Response | null = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    const body = isChatCompletions
      ? { model, messages, temperature: 0.2 }
      : { q: normalized, source: "en", target: "mn", format: "text", api_key: apiKey };

    translated = await fetch(url.toString(), {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000)
    });
    if (translated.status !== 429 && translated.status !== 503) break;
    const retryAfter = Number(translated.headers.get("retry-after") || 0);
    await sleep(retryAfter > 0 ? Math.min(5000, retryAfter * 1000) : Math.min(30000, 1500 * 2 ** attempt));
  }

  if (isCloudflare && translated && [400, 403, 404, 405].includes(translated.status) && /^@cf\/[\w./-]+$/.test(model)) {
    const match = url.pathname.match(/^\/client\/v4\/accounts\/([a-f0-9]{32})\/ai(?:\/|$)/i);
    if (match) {
      translated = await fetch(`https://api.cloudflare.com/client/v4/accounts/${match[1]}/ai/run/${model}`, {
        method: "POST", headers, body: JSON.stringify({ messages, temperature: 0.2 }), signal: AbortSignal.timeout(12000)
      });
    }
  }
  let targetText: string;
  if (!translated?.ok) {
    if (!translated || ![401, 403, 429, 503].includes(translated.status)) {
      throw new Error(`Translation failed: HTTP ${translated?.status || "unknown"}`);
    }
    targetText = await translatePublicSynopsis(normalized);
  } else {
    const result = await translated.json() as {
      result?: { response?: string };
      translatedText?: string;
      data?: { translations?: Array<{ translatedText?: string }> };
      choices?: Array<{ message?: { content?: string } }>;
    };
    targetText = (result.choices?.[0]?.message?.content || result.result?.response ||
      result.translatedText || result.data?.translations?.[0]?.translatedText || "").trim();
  }
  if (!targetText || !/[А-Яа-яЁёӨөҮү]/u.test(targetText)) throw new Error("Translation provider returned invalid Mongolian text");

  await prisma.translationCache.upsert({
    where: { hash },
    create: { hash, sourceText: normalized, targetText },
    update: { targetText }
  });
  return targetText;
}

async function readMovieMetadata(movie: { tmdbId: number; titleEn: string; year?: number | null }) {
  const source = await fetchTMDBMovie(movie.tmdbId);
  if (!source) return null;
  const titleEn = (source.title || source.original_title || movie.titleEn).trim();
  const descriptionEn = source.overview?.trim() || "";
  const posterUrl = source.poster_path ? `${TMDB_IMAGE}${source.poster_path}` : "";
  if (!titleEn) return null;
  const year = Number(source.release_date?.slice(0, 4)) || movie.year || null;
  return {
    titleEn, descriptionEn, officialMn: source.translations?.translations?.find(row => row.iso_639_1 === "mn" && row.data?.overview?.trim())?.data?.overview?.trim(), posterUrl: posterUrl || null, year,
    descSource: `https://www.themoviedb.org/movie/${movie.tmdbId}`,
    backdropUrl: source.backdrop_path ? `https://image.tmdb.org/t/p/w1280${source.backdrop_path}` : null,
    runtime: source.runtime || null,
    rating: source.vote_count ? source.vote_average ?? null : null,
    genres: (source.genres || []).map(genre => genreNames[genre.id] || genre.name),
    directors: [...new Set(source.credits?.crew?.filter(person => person.job === "Director").map(person => person.name))],
    cast: (source.credits?.cast || []).slice(0, 20).map(person => ({
      id: person.id, name: person.name, character: person.character,
      image: person.profile_path ? `https://image.tmdb.org/t/p/w185${person.profile_path}` : null
    }))
  };
}

async function localizeMovie(descriptionEn: string, officialMn?: string) {
  const descMn = officialMn || (descriptionEn ? await translateSynopsis(descriptionEn) : null);
  return { descMn, metadataVersion: METADATA_VERSION };
}

export async function ingestMovies(limit = 50, startPage = 1, pageCount = 5, rotateHistory = false) {
  if (!process.env.TMDB_API_KEY && !process.env.TMDB_API_READ_ACCESS_TOKEN) {
    throw new Error("TMDB_API_KEY or TMDB_API_READ_ACCESS_TOKEN is required");
  }

  const now = new Date();
  const items: FeedItem[] = [];
  const pageSize = Math.min(50, Math.max(1, limit));
  const feedErrors: string[] = [];
  let pagesFetched = 0;
  const examinedPages: number[] = [];
  let totalPages = 0;
  const releaseYears = [2026, 2025];
  const slot = Math.floor(now.getTime() / (20 * 60_000));
  for (let index = 0; index < pageCount; index++) {
    const focusYear = rotateHistory && index > 0 && index <= releaseYears.length ? releaseYears[index - 1] : undefined;
    const page = focusYear ? 1 + (slot % (focusYear === 2026 ? 5 : 7))
      : rotateHistory && index > 0 && totalPages > 1
      ? 2 + (slot * (pageCount - 1) + index - 1) % (totalPages - 1)
      : startPage + index;
    if (!focusYear && examinedPages.includes(page)) break;
    if (Date.now() - now.getTime() > 60_000) break;
    try {
      const response = await fetchWithBackoff(`${VIDNEXT}/movies?sort=added&limit=${pageSize}&page=${page}${focusYear ? `&year=${focusYear}` : ""}`, {}, 2);
      if (!response.ok) throw new Error(`Vidnext feed failed: ${response.status}`);
      const payload = await response.json() as { items?: FeedItem[]; pagination?: { total_pages?: number } };
      if (!Array.isArray(payload.items)) throw new Error("Invalid Vidnext feed");
      pagesFetched++;
      if (!focusYear) examinedPages.push(page);
      items.push(...payload.items);
      const reportedPages = Number(payload.pagination?.total_pages);
      if (index === 0 && Number.isSafeInteger(reportedPages) && reportedPages > 0) totalPages = Math.min(10_000, reportedPages);
      if (payload.items.length < pageSize && (!rotateHistory || totalPages < 2)) break;
    } catch (error) {
      feedErrors.push(`page ${page}: ${error instanceof Error ? error.message : String(error)}`);
      break;
    }
  }
  const report = { received: items.length, inserted: 0, published: 0, skipped: 0, queued: 0, errors: 0, errorDetails: [] as string[], skipReasons: { invalidId: 0, missingName: 0, missingEmbed: 0, rejectedEmbedHost: 0, alreadyExists: 0 }, sampleItems: [] as Array<{ keys: string[]; id: string; name: string; embedHost: string | null }> };

  report.errors += feedErrors.length;
  report.errorDetails.push(...feedErrors);
  let catalogPublished = 0;
  let translationPaused = false;

  for (const item of items) {
    const tmdbId = Number(item.id);
    let embedHost: string | null = null;
    try { embedHost = item.embed ? new URL(item.embed).hostname : null; } catch { /* invalid URL */ }
    if (report.sampleItems.length < 5) report.sampleItems.push({ keys: Object.keys(item as object), id: String(item.id ?? ""), name: String(item.name ?? ""), embedHost });
    if (!Number.isSafeInteger(tmdbId) || tmdbId <= 0) { report.skipped++; report.skipReasons.invalidId++; continue; }
    if (!item.name?.trim()) { report.skipped++; report.skipReasons.missingName++; continue; }
    if (!item.embed) { report.skipped++; report.skipReasons.missingEmbed++; continue; }
    if (!allowedEmbed(item.embed)) { report.skipped++; report.skipReasons.rejectedEmbedHost++; continue; }
    const result = await prisma.movie.createMany({
      data: {
        tmdbId, imdb: item.imdb || null, slug: slugify(item.name, tmdbId),
        titleEn: item.name, year: item.year || null, quality: item.quality || null,
        embedUrl: item.embed, status: MovieStatus.draft
      },
      skipDuplicates: true
    });
    report.inserted += result.count;
    if (!result.count) {
      report.skipped++;
      report.skipReasons.alreadyExists++;
    }
  }

  // Alternate new imports and legacy refreshes so neither queue can starve.
  const [pending, legacy] = await Promise.all([
    prisma.movie.findMany({
      where: { status: MovieStatus.draft, OR: [{ retryAt: null }, { retryAt: { lte: now } }] },
      take: 65, orderBy: [{ year: { sort: "desc", nulls: "last" } }, { createdAt: "asc" }]
    }),
    prisma.movie.findMany({
      where: { status: MovieStatus.live, AND: [
        { OR: [{ metadataVersion: null }, { metadataVersion: { not: METADATA_VERSION } }] },
        { OR: [{ retryAt: null }, { retryAt: { lte: now } }] }
      ] },
      take: 8, orderBy: { updatedAt: "asc" }
    })
  ]);
  const queue = Array.from({ length: Math.max(pending.length, legacy.length) },
    (_, index) => [pending[index], legacy[index]]).flat().filter(Boolean);
  for (const movie of queue) {
    if (Date.now() - now.getTime() > 180_000) break;
    const lease = new Date(Date.now() + 300_000);
    const claimed = await prisma.movie.updateMany({
      where: { id: movie.id, updatedAt: movie.updatedAt }, data: { retryAt: lease }
    });
    if (!claimed.count) continue;
    try {
      const details = await readMovieMetadata(movie);
      if (!details) throw new Error("TMDB мэдээлэл олдсонгүй");
      const { descriptionEn, officialMn, ...metadata } = details;
      const stored = await prisma.movie.updateMany({
        where: { id: movie.id, retryAt: lease },
        data: { ...metadata, status: MovieStatus.live }
      });
      if (!stored.count) continue;
      if (movie.status === MovieStatus.draft) catalogPublished += stored.count;
      if (translationPaused && descriptionEn && !officialMn) {
        await prisma.movie.updateMany({ where: { id: movie.id, retryAt: lease }, data: {
          retryAt: new Date(Date.now() + 20 * 60_000)
        } });
        report.queued++;
        continue;
      }
      const localized = await localizeMovie(descriptionEn, officialMn);
      const saved = await prisma.movie.updateMany({
        where: { id: movie.id, retryAt: lease },
        data: { ...localized, status: MovieStatus.live, retryAt: null, ingestTries: 0 }
      });
      report.published += saved.count;
    } catch (error) {
      if (error instanceof Error && /^Translation failed: HTTP (401|403|429)$/.test(error.message)) {
        translationPaused = true;
      }
      const tries = movie.ingestTries + 1;
      await prisma.movie.updateMany({
        where: { id: movie.id, retryAt: lease },
        data: { ingestTries: tries, retryAt: new Date(Date.now() + Math.min(1440, 20 * 2 ** tries) * 60_000) }
      });
      report.errors++;
      report.queued++;
      report.errorDetails.push(`movie ${movie.tmdbId}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  const [pendingRefresh, pendingImport] = await Promise.all([
    prisma.movie.count({ where: {
      status: MovieStatus.live,
      OR: [{ metadataVersion: null }, { metadataVersion: { not: METADATA_VERSION } }]
    } }),
    prisma.movie.count({ where: { status: MovieStatus.draft } })
  ]);

  return { ...report, pagesFetched, examinedPages, catalogPublished, pendingRefresh, pendingImport };
}

export async function regenerateMovieMetadata(id: string) {
  const movie = await prisma.movie.findUnique({ where: { id } });
  if (!movie) throw new Error("Movie not found");
  const details = await readMovieMetadata(movie);
  if (!details) throw new Error("TMDB metadata unavailable");
  const { descriptionEn, officialMn, ...metadata } = details;
  await prisma.movie.update({ where: { id }, data: metadata });
  const localized = await localizeMovie(descriptionEn, officialMn);
  return prisma.movie.update({ where: { id }, data: { ...localized, status: MovieStatus.live, retryAt: null, ingestTries: 0 } });
}
