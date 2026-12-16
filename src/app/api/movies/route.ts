import { NextRequest, NextResponse } from "next/server";
import { getLiveMovies } from "@/lib/movies";
export const runtime = "nodejs";
export const revalidate = 900;
export async function GET(request: NextRequest) {
  const cursor = request.nextUrl.searchParams.get("cursor") || undefined;
  const data = await getLiveMovies(cursor);
  return NextResponse.json(data, { headers: { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600" } });
}
