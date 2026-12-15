import { NextRequest, NextResponse } from "next/server";
import { getCatalog } from "@/lib/catalog";

export async function GET(request: NextRequest) {
  const type = request.nextUrl.searchParams.get("type") === "series" ? "series" : "movie";
  const kind = request.nextUrl.searchParams.get("kind") || "top";
  const catalog = await getCatalog(kind, type);
  return NextResponse.json(catalog, { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
}
