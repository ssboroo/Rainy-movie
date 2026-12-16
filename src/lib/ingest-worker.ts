import { createHash } from "node:crypto";
import { MovieStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const VIDNEXT = "https://api.vidnext.pro/v1";
const TMDB = "https://api.themoviedb.org/3";
const TMDB_IMAGE = "https://image.tmdb.org/t/p/w500";
const USER_AGENT = process.env.INGEST_USER_AGENT || "RAINY-MOVIE/1.0 (metadata-ingest; contact: admin@rainy.studio)";
type FeedItem = { id: number | string; imdb?: string; name: string; year?: number; quality?: string; embed?: string; updated_at?: string };
type TMDBMovie = { id: number; title?: string; original_title?: string; overview?: string; release_date?: string; poster_path?: string | null };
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
    await sleep(retryAfter > 0 ? retryAfter * 1000 : Math.min(30000, 1000 * 2 ** attempt));
  }
  throw new Error("Upstream rate limit: retry budget exhausted");
}

async function fetchTMDBMovie(tmdbId: number): Promise<TMDBMovie | null> {
  const key = process.env.TMDB_API_KEY;
  const token = process.env.TMDB_API_READ_ACCESS_TOKEN;
  if (!key && !token) throw new Error("TMDB_API_KEY or TMDB_API_READ_ACCESS_TOKEN is required");
  const url = new URL(`${TMDB}/movie/${tmdbId}`);
  url.searchParams.set("language", "en-US");
  if (key) url.searchParams.set("api_key", key);
  const response = await fetchWithBackoff(url.toString(), token ? { Authorization: `Bearer ${token}` } : {});
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`TMDB request failed: ${response.status}`);
  const movie = await response.json() as TMDBMovie;
  if (!movie.id || !movie.title?.trim()) return null;
  return movie;
}

async function translate(text: string): Promise<string> {
  const normalized = text.trim();
  if (!normalized) throw new Error("Cannot translate empty text");
  const hash = hashText("kinomon-v2:" + (process.env.TRANSLATE_MODEL || "openrouter/free") + ":" + normalized);
  const cached = await prisma.translationCache.findUnique({ where: { hash } });
  if (cached) return cached.targetText;

  const endpoint = process.env.TRANSLATE_API_URL;
  const apiKey = process.env.TRANSLATE_API_KEY;
  if (!endpoint || !apiKey) throw new Error("OpenRouter TRANSLATE_API_URL and TRANSLATE_API_KEY are required");

  const url = new URL(endpoint);
  const isOpenRouter = url.hostname === "openrouter.ai";
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "User-Agent": USER_AGENT,
    Authorization: `Bearer ${apiKey}`
  };
  if (isOpenRouter) {
    headers["HTTP-Referer"] = process.env.NEXT_PUBLIC_SITE_URL || "https://rainy.studio";
    headers["X-Title"] = "RAINY MOVIE";
  }

  let translated: Response | null = null;
  for (let attempt = 0; attempt < 5; attempt++) {
    const body = isOpenRouter
      ? {
          model: process.env.TRANSLATE_MODEL || "openrouter/free",
          messages: [
            { role: "system", content: "You are a native Mongolian film editor. Write natural contemporary Mongolian Cyrillic (Khalkha), not literal English syntax. For a movie title, produce a concise meaningful title, preserving proper names when appropriate. For a synopsis, write polished cinematic prose with correct Mongolian grammar, spelling and case endings. Preserve every factual detail and character name; do not invent plot details or spoilers. Avoid Russian and English filler, awkward calques and unnecessary transliteration. Return only the finished Mongolian text." },
            { role: "user", content: normalized }
          ],
          temperature: 0.2
        }
      : { q: normalized, source: "en", target: "mn", format: "text", api_key: apiKey };

    translated = await fetch(url.toString(), {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30000)
    });
    if (translated.status !== 429 && translated.status !== 503) break;
    const retryAfter = Number(translated.headers.get("retry-after") || 0);
    await sleep(retryAfter > 0 ? retryAfter * 1000 : Math.min(30000, 1500 * 2 ** attempt));
  }

  if (!translated || !translated.ok) {
    const detail = translated ? (await translated.text()).slice(0, 500) : "request failed";
    throw new Error(`Translation failed: ${translated?.status || "unknown"} ${detail}`);
  }

  const result = await translated.json() as {
    translatedText?: string;
    data?: { translations?: Array<{ translatedText?: string }> };
    choices?: Array<{ message?: { content?: string } }>;
  };
  const targetText = (
    result.choices?.[0]?.message?.content ||
    result.translatedText ||
    result.data?.translations?.[0]?.translatedText ||
    ""
  ).trim();
  if (!targetText || !/[А-Яа-яЁёӨөҮү]/u.test(targetText)) throw new Error("Translation provider returned invalid Mongolian text");

  await prisma.translationCache.upsert({
    where: { hash },
    create: { hash, sourceText: normalized, targetText },
    update: { targetText }
  });
  return targetText;
}

function firstTwoSentences(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  const matches = clean.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [clean];
  return matches.slice(0, 2).join(" ").trim();
}

async function enrichMovie(movie: { tmdbId: number; titleEn: string; year?: number | null }): Promise<{ titleEn: string; titleMn?: string; descMn?: string; posterUrl: string; descSource: string; year: number | null } | null> {
  const source = await fetchTMDBMovie(movie.tmdbId);
  if (!source) return null;
  const titleEn = (source.title || source.original_title || movie.titleEn).trim();
  const descriptionEn = firstTwoSentences(source.overview || "");
  const posterUrl = source.poster_path ? `${TMDB_IMAGE}${source.poster_path}` : "";
  if (!titleEn || !descriptionEn || !posterUrl) return null;
  if (!process.env.TRANSLATE_API_URL?.trim() || !process.env.TRANSLATE_API_KEY?.trim()) {
    throw new Error("OpenRouter TRANSLATE_API_URL and TRANSLATE_API_KEY are required; refusing to publish untranslated metadata");
  }
  const [titleMn, descMn] = await Promise.all([translate(titleEn), translate(descriptionEn)]);
  if (!titleMn.trim() || !descMn.trim()) throw new Error("Mongolian title or description is empty");
  const year = Number(source.release_date?.slice(0, 4)) || movie.year || null;
  return { titleEn, titleMn, descMn, posterUrl, descSource: `https://www.themoviedb.org/movie/${movie.tmdbId}#kinomon-v2`, year };
}

export async function ingestMovies(limit = 50) {
  if (!process.env.TMDB_API_KEY && !process.env.TMDB_API_READ_ACCESS_TOKEN) {
    throw new Error("TMDB_API_KEY or TMDB_API_READ_ACCESS_TOKEN is required");
  }

  const response = await fetchWithBackoff(`${VIDNEXT}/movies?sort=added&limit=${Math.min(50, Math.max(1, limit))}&page=1`);
  if (!response.ok) throw new Error(`Vidnext feed failed: ${response.status}`);
  const payload = await response.json() as { items?: FeedItem[] };
  const items = Array.isArray(payload.items) ? payload.items : [];
  const report = { received: items.length, inserted: 0, published: 0, skipped: 0, queued: 0, errors: 0, errorDetails: [] as string[], skipReasons: { invalidId: 0, missingName: 0, missingEmbed: 0, rejectedEmbedHost: 0, alreadyExists: 0 }, sampleItems: [] as Array<{ keys: string[]; id: string; name: string; embedHost: string | null }> };

  for (const item of items) {
    const tmdbId = Number(item.id);
    let embedHost: string | null = null;
    try { embedHost = item.embed ? new URL(item.embed).hostname : null; } catch { /* invalid URL */ }
    if (report.sampleItems.length < 5) report.sampleItems.push({ keys: Object.keys(item as object), id: String(item.id ?? ""), name: String(item.name ?? ""), embedHost });
    if (!Number.isSafeInteger(tmdbId) || tmdbId <= 0) { report.skipped++; report.skipReasons.invalidId++; continue; }
    if (!item.name?.trim()) { report.skipped++; report.skipReasons.missingName++; continue; }
    if (!item.embed) { report.skipped++; report.skipReasons.missingEmbed++; continue; }
    if (!allowedEmbed(item.embed)) { report.skipped++; report.skipReasons.rejectedEmbedHost++; continue; }
    const exists = await prisma.movie.findUnique({ where: { tmdbId }, select: { id: true, status: true, titleMn: true, descMn: true, posterUrl: true, retryAt: true, ingestTries: true } });
    if (exists) {
      report.skipReasons.alreadyExists++;
      if (exists.status !== MovieStatus.live || !exists.titleMn || !exists.descMn || !exists.posterUrl) {
        await prisma.movie.update({ where: { id: exists.id }, data: { imdb: item.imdb || null, titleEn: item.name, year: item.year || null, quality: item.quality || null, embedUrl: item.embed, status: MovieStatus.draft, retryAt: new Date(), ingestTries: 0 } });
        report.queued++;
      } else {
        report.skipped++;
      }
      continue;
    }
    const created = await prisma.movie.create({
      data: {
        tmdbId, imdb: item.imdb || null, slug: slugify(item.name, tmdbId),
        titleEn: item.name, year: item.year || null, quality: item.quality || null,
        embedUrl: item.embed, status: MovieStatus.draft, retryAt: new Date()
      }
    });
    report.inserted++;
    try {
      const metadata = await enrichMovie({ tmdbId, titleEn: item.name, year: item.year });
      if (!metadata) {
        await prisma.movie.update({ where: { id: created.id }, data: { retryAt: new Date(Date.now() + 20 * 60 * 1000), ingestTries: 1 } });
        report.queued++;
      } else {
        await prisma.movie.update({ where: { id: created.id }, data: { ...metadata, status: MovieStatus.live, retryAt: null } });
        report.published++;
      }
    } catch (error) {
      await prisma.movie.update({ where: { id: created.id }, data: { retryAt: new Date(Date.now() + 20 * 60 * 1000), ingestTries: 1 } });
      report.errors++;
      report.errorDetails.push(`new movie ${item.id}: ${error instanceof Error ? error.message : String(error)}`);
    }
    await sleep(1200);
  }

  const retries = await prisma.movie.findMany({ where: { status: MovieStatus.draft, retryAt: { lte: new Date() } }, take: 20, orderBy: { retryAt: "asc" } });
  for (const movie of retries) {
    try {
      const metadata = await enrichMovie(movie);
      if (metadata) {
        await prisma.movie.update({ where: { id: movie.id }, data: { ...metadata, status: MovieStatus.live, retryAt: null } });
        report.published++;
      } else {
        const tries = movie.ingestTries + 1;
        await prisma.movie.update({ where: { id: movie.id }, data: { ingestTries: tries, retryAt: new Date(Date.now() + Math.min(24 * 60, 20 * 2 ** tries) * 60 * 1000) } });
        report.queued++;
      }
    } catch (error) {
      const tries = movie.ingestTries + 1;
      await prisma.movie.update({ where: { id: movie.id }, data: { ingestTries: tries, retryAt: new Date(Date.now() + Math.min(24 * 60, 20 * 2 ** tries) * 60 * 1000) } });
      report.errors++;
      report.errorDetails.push(`retry movie ${movie.tmdbId}: ${error instanceof Error ? error.message : String(error)}`);
    }
    await sleep(1200);
  }
  // Backfill previously imported records whose metadata still came from Wikipedia.
  const legacyMovies = await prisma.movie.findMany({
    where: {
      status: MovieStatus.live,
      OR: [{ descSource: null }, { descSource: { not: { contains: "#kinomon-v2" } } }]
    },
    take: 10,
    orderBy: { updatedAt: "asc" }
  });
  for (const movie of legacyMovies) {
    try {
      const metadata = await enrichMovie(movie);
      if (metadata) {
        await prisma.movie.update({ where: { id: movie.id }, data: metadata });
        report.published++;
      }
    } catch (error) {
      report.errors++;
      report.errorDetails.push(`backfill movie ${movie.tmdbId}: ${error instanceof Error ? error.message : String(error)}`);
    }
    await sleep(1200);
  }

  return report;
}

export async function regenerateMovieMetadata(id: string) {
  const movie = await prisma.movie.findUnique({ where: { id } });
  if (!movie) throw new Error("Movie not found");
  const metadata = await enrichMovie(movie);
  if (!metadata) throw new Error("TMDB metadata unavailable or missing poster/overview");
  return prisma.movie.update({ where: { id }, data: { ...metadata, status: MovieStatus.live, retryAt: null } });
}
