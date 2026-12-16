import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { MovieStatus } from "@prisma/client";
import { regenerateMovieMetadata } from "@/lib/ingest-worker";
export const runtime = "nodejs";
export const maxDuration = 60;
export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!process.env.ADMIN_TOKEN || request.headers.get("authorization") !== `Bearer ${process.env.ADMIN_TOKEN}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const movie = await prisma.movie.findUnique({ where: { id } });
  if (!movie) return NextResponse.json({ error: "Not found" }, { status: 404 });
  try {
    const updated = await regenerateMovieMetadata(id);
    return NextResponse.json({ item: updated });
  } catch (error) {
    await prisma.movie.update({ where: { id }, data: { status: MovieStatus.draft, retryAt: new Date(Date.now() + 20 * 60 * 1000) } });
    return NextResponse.json({ error: error instanceof Error ? error.message : "Regeneration failed" }, { status: 502 });
  }
}
