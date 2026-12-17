import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export const runtime = "nodejs";
export const revalidate = 86400;
export async function GET(_: Request, context: { params: Promise<{ tmdbId: string }> }) {
  const { tmdbId: raw } = await context.params;
  const tmdbId = Number(raw);
  if (!Number.isSafeInteger(tmdbId) || tmdbId <= 0) return new NextResponse("Not found", { status: 404 });
  const movie = await prisma.movie.findUnique({ where: { tmdbId }, select: { posterUrl: true } });
  if (!movie?.posterUrl) return new NextResponse("Not found", { status: 404 });
  let url: URL;
  try { url = new URL(movie.posterUrl); } catch { return new NextResponse("Invalid poster", { status: 400 }); }
  if (url.protocol !== "https:" || !(url.hostname === "image.tmdb.org" || url.hostname === "wikimedia.org" || url.hostname.endsWith(".wikimedia.org"))) return new NextResponse("Invalid poster host", { status: 400 });
  const response = await fetch(url, { headers: { "User-Agent": process.env.INGEST_USER_AGENT || "KINOMON/1.0", Accept: "image/avif,image/webp,image/*" }, signal: AbortSignal.timeout(4000) }).catch(() => null);
  if (!response?.ok || !response.body) return new NextResponse("Poster unavailable", { status: 404 });
  const contentType = response.headers.get("content-type") || "image/jpeg";
  if (!contentType.startsWith("image/")) return new NextResponse("Invalid image", { status: 415 });
  return new NextResponse(response.body, { headers: { "Content-Type": contentType, "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800", "X-Content-Type-Options": "nosniff" } });
}
