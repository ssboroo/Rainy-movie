import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { MovieStatus } from "@prisma/client";
export const runtime = "nodejs";
export const revalidate = 900;
export async function GET(request: NextRequest) {
  const p = request.nextUrl.searchParams;
  const page = Math.min(100, Math.max(1, Number(p.get("page") || 1)));
  const kind = p.get("kind") || "popular";
  const orderBy = kind === "popular" ? [{ views: "desc" as const }, { createdAt: "desc" as const }] : [{ createdAt: "desc" as const }];
  const movies = await prisma.movie.findMany({ where: { status: MovieStatus.live }, orderBy, skip: (page - 1) * 24, take: 24, select: { id: true, tmdbId: true, slug: true, titleMn: true, titleEn: true, year: true, quality: true, posterUrl: true, views: true } });
  return NextResponse.json({ movies, page, type: "movie" }, { headers: { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600" } });
}
