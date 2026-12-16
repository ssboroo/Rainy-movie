import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export const runtime = "nodejs";
export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") || "").trim().slice(0, 100);
  if (!q) return NextResponse.json({ movies: [] });
  const movies = await prisma.$queryRaw<Array<{ id: string; slug: string; titleMn: string | null; titleEn: string; year: number | null; posterUrl: string | null }>>`
    SELECT "id", "slug", "titleMn", "titleEn", "year", "posterUrl" FROM "Movie"
    WHERE "status" = 'live' AND (to_tsvector('simple', coalesce("titleMn",'') || ' ' || "titleEn") @@ plainto_tsquery('simple', ${q})
    OR "titleMn" ILIKE ${"%" + q + "%"} OR "titleEn" ILIKE ${"%" + q + "%"})
    ORDER BY "createdAt" DESC LIMIT 100
  `;
  return NextResponse.json({ movies });
}
