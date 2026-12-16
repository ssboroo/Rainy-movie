import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { MovieStatus } from "@prisma/client";
export const runtime = "nodejs";
export async function POST(_: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const result = await prisma.movie.updateMany({ where: { slug, status: MovieStatus.live }, data: { views: { increment: 1 } } });
  return NextResponse.json({ ok: result.count === 1 }, { status: result.count === 1 ? 200 : 404 });
}
