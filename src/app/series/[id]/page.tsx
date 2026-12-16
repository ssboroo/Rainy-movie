import Link from "next/link";
import FullscreenPlayer from "@/components/fullscreen-player";
import { notFound } from "next/navigation";
import { getTvDetails, getTvSeason, seriesGenres, showGenres, tvImage } from "@/lib/tv-catalog";
import { episodeEmbed, getVidnextShowTemplate } from "@/lib/vidnext";

const genres: Record<number, string> = { ...seriesGenres, ...showGenres };

export default async function SeriesDetail({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ season?: string; episode?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  if (!/^\d{1,10}$/.test(id)) notFound();
  const item = await getTvDetails(id);
  if (!item) notFound();
  const seasons = (item.seasons ?? []).filter(row => row.episode_count > 0);
  const requestedSeason = seasons.find(row => row.season_number === Number(query.season));
  const currentSeason = requestedSeason ?? seasons.find(row => row.season_number > 0) ?? seasons[0];
  const seasonNumber = currentSeason?.season_number;
  const [season, template] = await Promise.all([
    seasonNumber === undefined ? null : getTvSeason(id, seasonNumber).catch(() => null),
    currentSeason ? getVidnextShowTemplate(id, item.name).catch(() => null) : null
  ]);
  const today = new Date().toISOString().slice(0, 10);
  const episodes = (season?.episodes ?? []).filter(row => row.episode_number > 0);
  const episode = episodes.find(row => row.episode_number === Number(query.episode))
    ?? episodes.find(row => !row.air_date || row.air_date <= today);
  const embed = episode && seasonNumber !== undefined && (!episode.air_date || episode.air_date <= today)
    ? episodeEmbed(template, seasonNumber, episode.episode_number)
    : null;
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
    <section className="mt-8" aria-labelledby="episodes-heading">
      <h2 id="episodes-heading" className="text-xl font-extrabold">Улирал, анги</h2>
      {seasons.length > 0 && <nav aria-label="Улирал" className="mt-3 flex gap-2 overflow-x-auto pb-2">
        {seasons.map(row => <Link key={row.season_number} href={`/series/${id}?season=${row.season_number}#episodes-heading`}
          aria-current={row.season_number === seasonNumber ? "true" : undefined}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${row.season_number === seasonNumber ? "bg-[#e50914]" : "bg-white/10"}`}>
          {row.season_number === 0 ? "Тусгай анги" : `${row.season_number}-р улирал`}
        </Link>)}
      </nav>}
      {episodes.length > 0 && <ol aria-label="Ангиуд" className="mt-3 flex gap-2 overflow-x-auto pb-3">
        {episodes.map(row => <li key={row.id} className="shrink-0">
          <Link href={`/series/${id}?season=${seasonNumber}&episode=${row.episode_number}#episodes-heading`}
            aria-current={row.episode_number === episode?.episode_number ? "true" : undefined}
            title={row.name} className={`block rounded-lg px-3 py-2 text-sm font-bold ${row.episode_number === episode?.episode_number ? "bg-[#e50914]" : "bg-white/10"}`}>
            {`${row.episode_number}-р анги`}
          </Link>
        </li>)}
      </ol>}
      {episode && <p className="my-3 text-sm text-white/75">{episode.name}</p>}
      {embed ? <FullscreenPlayer><iframe key={embed} className="h-full w-full" src={embed} title={`${item.name} · ${episode?.name}`}
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media" sandbox="allow-scripts allow-same-origin allow-presentation" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/></FullscreenPlayer> :
        <p className="mt-4 rounded-xl border border-white/10 bg-[#111319] p-4 text-sm text-white/65">
          {episode?.air_date && episode.air_date > today ? "Энэ анги хараахан гараагүй байна." :
            !episodes.length ? "Ангийн жагсаалт одоогоор ачаалагдсангүй." : "Энэ ангийн видео эх сурвалж одоогоор олдсонгүй."}
        </p>}
    </section>
  </main>;
}
