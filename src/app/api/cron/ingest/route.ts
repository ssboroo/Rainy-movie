import { NextRequest, NextResponse } from "next/server";
import { ingestMovies } from "@/lib/ingest-worker";
export const runtime = "nodejs";
export const maxDuration = 300;
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const requestedPage = request.nextUrl.searchParams.get("page");
  const page = Number(requestedPage ?? 1);
  const pages = Number(request.nextUrl.searchParams.get("pages") ?? 5);
  if (!Number.isSafeInteger(page) || page < 1 || page > 10_000 ||
      !Number.isSafeInteger(pages) || pages < 1 || pages > 5) {
    return NextResponse.json({ error: "Invalid pagination" }, { status: 400 });
  }
  try { return NextResponse.json(await ingestMovies(50, page, pages, requestedPage === null)); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Ingest failed" }, { status: 502 }); }
}
