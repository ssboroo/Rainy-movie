import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { MovieStatus } from "@prisma/client";
export const revalidate = 900;
export default async function LegacyMovieRedirect({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const movie = await prisma.movie.findFirst({ where: { tmdbId: Number(id), status: MovieStatus.live }, select: { slug: true } });
  if (!movie) notFound();
  redirect(`/kino/${movie.slug}`);
}
