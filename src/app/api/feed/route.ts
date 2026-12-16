import { NextRequest, NextResponse } from "next/server";
import { getVidnextMovies, getVidnextShows, getVidnextTrending } from "@/lib/vidnext";

export const runtime = "nodejs";
export async function GET(request: NextRequest) {
  const p = request.nextUrl.searchParams;
  const source = p.get("source") || "movies";
  try {
    if (source === "trending") {
      const period = p.get("period") === "day" || p.get("period") === "month" ? p.get("period") as "day" | "month" : "week";
      return NextResponse.json(await getVidnextTrending(period), { headers: { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600" } });
    }
    if (source === "shows") {
      return NextResponse.json(await getVidnextShows(), { headers: { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600" } });
    }
    const page = Math.max(1, Math.min(500, Number(p.get("page") || 1)));
    const sort = p.get("sort") === "popular" || p.get("sort") === "year" ? p.get("sort") : "added";
    const yearValue = Number(p.get("year") || 0);
    const year = yearValue >= 1888 && yearValue <= new Date().getFullYear() + 2 ? yearValue : undefined;
    const q = (p.get("q") || "").slice(0, 100);
    const slider = p.get("slider") === "1";
    const data = await getVidnextMovies({ page, sort, year, q, slider });
    return NextResponse.json(data, { headers: { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600" } });
  } catch {
    return NextResponse.json({ error: "Vidnext каталог түр хугацаанд холбогдох боломжгүй байна.", items: [], pagination: { total_items: 0, next: null } }, { status: 502 });
  }
}
