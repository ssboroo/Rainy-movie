import { NextRequest, NextResponse } from "next/server";
import { ingestMovies } from "@/lib/ingest-worker";
export const runtime = "nodejs";
export const maxDuration = 300;
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try { return NextResponse.json(await ingestMovies(50)); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Ingest failed" }, { status: 502 }); }
}
