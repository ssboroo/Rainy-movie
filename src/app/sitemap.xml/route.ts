import { prisma } from "@/lib/prisma";
import { MovieStatus } from "@prisma/client";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://rainy.studio";
  const movies = await prisma.movie.findMany({ where: { status: MovieStatus.live }, select: { slug: true, updatedAt: true }, orderBy: { updatedAt: "desc" } });
  const urls = [`<url><loc>${base}/</loc></url>`, ...movies.map(movie => `<url><loc>${base}/kino/${encodeURIComponent(movie.slug)}</loc><lastmod>${movie.updatedAt.toISOString()}</lastmod></url>`)].join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600" } });
}
