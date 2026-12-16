import { prisma } from "@/lib/prisma";
import { MovieStatus } from "@prisma/client";

export const PAGE_SIZE = 24;
export async function getLiveMovies(cursor?: string) {
  let cursorDate: Date | undefined;
  let cursorId: string | undefined;
  if (cursor) {
    try {
      const decoded = Buffer.from(cursor, "base64url").toString("utf8").split("|");
      cursorDate = new Date(decoded[0]);
      cursorId = decoded[1];
      if (!cursorId || Number.isNaN(cursorDate.getTime())) cursorDate = undefined;
    } catch { cursorDate = undefined; }
  }
  const rows = await prisma.movie.findMany({
    where: { status: MovieStatus.live, ...(cursorDate && cursorId ? { OR: [{ createdAt: { lt: cursorDate } }, { createdAt: cursorDate, id: { lt: cursorId } }] } : {}) },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: PAGE_SIZE + 1,
    select: { id: true, tmdbId: true, slug: true, titleMn: true, titleEn: true, year: true, createdAt: true }
  });
  const hasMore = rows.length > PAGE_SIZE;
  const items = rows.slice(0, PAGE_SIZE);
  const last = items.at(-1);
  return { items, nextCursor: hasMore && last ? Buffer.from(`${last.createdAt.toISOString()}|${last.id}`).toString("base64url") : null };
}
