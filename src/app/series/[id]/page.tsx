import Link from "next/link";
import FullscreenPlayer from "@/components/fullscreen-player";
import { notFound } from "next/navigation";
import { getTvDetails, seriesGenres, showGenres, tvImage } from "@/lib/tv-catalog";
import { getVidnextShows } from "@/lib/vidnext";

const genres: Record<number, string> = { ...seriesGenres, ...showGenres };

function allowedPlayer(src?: string) {
  if (!src || !URL.canParse(src)) return null;
  const url = new URL(src);
  return url.protocol === "https:" && (url.hostname === "vidnext.pro" || url.hostname.endsWith(".vidnext.pro")) ? url.href : null;
}

export default async function SeriesDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d{1,10}$/.test(id)) notFound();
  const item = await getTvDetails(id);
  if (!item) notFound();
  const shows = await getVidnextShows({ lookup: item.name.slice(0, 100) }).catch(() => null);
  const embed = allowedPlayer(shows?.items.find(show => String(show.id) === id)?.embed);
  const image = tvImage(item.poster_path, "w780");

  return <main className="mx-auto min-h-screen max-w-6xl px-4 py-8 md:px-8">
    <Link href={item.genres?.some(genre => Object.hasOwn(showGenres, genre.id)) ? "/tv-show" : "/series"} className="text-sm font-bold text-white/70 hover:text-white">← Каталог руу буцах</Link>
    <div className="mt-6 grid gap-6 sm:grid-cols-[180px_1fr] md:grid-cols-[220px_1fr]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {image && <img src={image} alt="" className="aspect-[2/3] w-40 rounded-xl object-cover sm:w-full"/>}
      <div>
        <h1 className="text-3xl font-extrabold md:text-5xl">{item.name}</h1>
        <p className="mt-3 text-sm text-white/70">{[item.first_air_date?.slice(0, 4), item.number_of_seasons ? `${item.number_of_seasons} бүлэг` : "", item.number_of_episodes ? `${item.number_of_episodes} анги` : ""].filter(Boolean).join(" · ")}</p>
        <ul className="mt-4 flex flex-wrap gap-2">{item.genres?.map(genre => <li key={genre.id} className="rounded-full border border-white/20 px-3 py-1 text-xs">{genres[genre.id] ?? genre.name}</li>)}</ul>
        {item.overview && <p lang="en" className="mt-4 max-w-2xl text-sm leading-7 text-white/75">{item.overview}</p>}
      </div>
    </div>
    {embed ? <div className="mt-8"><FullscreenPlayer><iframe className="h-full w-full" src={embed} title={item.name}
      allow="autoplay; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/></FullscreenPlayer></div> :
      <p className="mt-8 rounded-xl border border-white/10 bg-[#111319] p-4 text-sm text-white/65">Үзэх эх сурвалж одоогоор холбогдоогүй байна.</p>}
  </main>;
}
