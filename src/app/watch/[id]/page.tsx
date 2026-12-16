import Link from "next/link";
import { notFound } from "next/navigation";
import { getVidnextMovies } from "@/lib/vidnext";

export default async function WatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const feed = await getVidnextMovies({ q: id, page: 1 });
  const item = feed.items.find(movie => String(movie.id) === id);
  if (!item?.embed) notFound();
  let allowed = false;
  try {
    const url = new URL(item.embed);
    allowed = url.protocol === "https:" && (url.hostname === "vidnext.pro" || url.hostname.endsWith(".vidnext.pro"));
  } catch {}
  if (!allowed) notFound();
  return <main className="container min-h-screen py-10">
    <Link href="/search" className="text-sm text-white/50 hover:text-white">← Киноны сан</Link>
    <h1 className="mt-6 text-2xl font-black">{item.name}</h1>
    <div className="mt-5 aspect-video overflow-hidden rounded-2xl bg-black">
      <iframe src={item.embed} title={item.name} className="h-full w-full" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>
    </div>
  </main>;
}
