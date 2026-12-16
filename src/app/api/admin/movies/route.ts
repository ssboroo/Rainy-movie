import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { MovieStatus } from "@prisma/client";
export const runtime = "nodejs";
function authorized(request: NextRequest) {
  const token = process.env.ADMIN_TOKEN;
  return Boolean(token && request.headers.get("authorization") === `Bearer ${token}`);
}
export async function GET(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const items = await prisma.movie.findMany({ where: { status: MovieStatus.draft }, orderBy: { createdAt: "asc" }, take: 100 });
  return NextResponse.json({ items });
}
export async function PATCH(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json() as { id?: string; titleMn?: string; descMn?: string; action?: "save" | "publish" };
  if (!body.id) return NextResponse.json({ error: "Movie id required" }, { status: 400 });
  const movie = await prisma.movie.findUnique({ where: { id: body.id } });
  if (!movie) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const titleMn = body.titleMn?.trim() ?? movie.titleMn;
  const descMn = body.descMn?.trim() ?? movie.descMn;
  if (body.action === "publish" && (!movie.posterUrl || !titleMn || !descMn)) return NextResponse.json({ error: "Poster, Mongolian title and description are required" }, { status: 422 });
  const updated = await prisma.movie.update({ where: { id: body.id }, data: { titleMn, descMn, status: body.action === "publish" ? MovieStatus.live : MovieStatus.draft } });
  return NextResponse.json({ item: updated });
}
