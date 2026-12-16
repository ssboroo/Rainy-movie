import { prisma } from "@/lib/prisma";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const movie = await prisma.movie.findFirst({
    where: { slug, status: "live" }, select: { subtitleVtt: true }
  });
  if (!movie?.subtitleVtt) return new Response(null, { status: 404 });
  return new Response(movie.subtitleVtt, {
    headers: { "Content-Type": "text/vtt; charset=utf-8", "Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff" }
  });
}
