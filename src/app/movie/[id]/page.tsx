import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Star, Calendar, Clock } from "lucide-react";
import { getMovie } from "@/lib/catalog";
import WatchlistButton from "@/components/watchlist-button";
import AuthorizedPlayer from "@/components/authorized-player";

export default async function MoviePage({ params }: { params: Promise<{id:string}> }) {
  const {id} = await params;
  const movie = await getMovie(id);
  if (!movie) notFound();
  return <main className="min-h-screen pb-20">
    <div className="relative min-h-[420px] overflow-hidden">
      <img src={movie.background || movie.poster || ""} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35"/>
      <div className="absolute inset-0 bg-gradient-to-t from-[#08090c] via-[#08090c]/60 to-black/30"/>
      <div className="container relative z-10 py-10"><Link href="/" className="inline-flex items-center gap-2 text-sm text-white/65 hover:text-white"><ArrowLeft size={16}/> Буцах</Link>
        <div className="mt-28 max-w-3xl"><p className="text-xs tracking-[.25em] text-[#d6ad68]">RAINY MOVIE / MOVIE DETAIL</p><h1 className="mt-4 text-4xl font-black md:text-6xl">{movie.title}</h1><div className="mt-5 flex flex-wrap gap-5 text-sm text-white/60">{movie.year && <span className="flex items-center gap-2"><Calendar size={15}/>{movie.year}</span>}{movie.rating && <span className="flex items-center gap-2"><Star size={15} className="text-[#d6ad68]"/> {movie.rating}/10</span>}{movie.runtime && <span className="flex items-center gap-2"><Clock size={15}/>{movie.runtime} мин</span>}</div><div className="mt-5 flex flex-wrap gap-2">{movie.genres?.map(g=><span key={g} className="rounded-full border border-white/15 px-3 py-1 text-xs text-white/65">{g}</span>)}</div></div>
      </div>
    </div>
    <div className="container grid gap-10 lg:grid-cols-[1fr_280px]">
      <div><p className="mb-8 max-w-3xl text-base leading-8 text-white/65">{movie.overview || "Киноны тайлбар одоогоор байхгүй байна."}</p><div className="mb-5 flex flex-wrap gap-3"><WatchlistButton id={movie.id} title={movie.title} poster={movie.poster}/></div><AuthorizedPlayer id={movie.id}/><p className="mt-4 text-xs text-white/30">Видео зөвхөн эрх бүхий эх сурвалжаас тоглогдоно. Хадмалын эх сурвалж холболт дараагийн хөгжүүлэлтийн шатанд.</p></div>
      <aside><div className="overflow-hidden rounded-2xl border border-white/10"><img src={movie.poster || ""} alt={movie.title} className="w-full"/></div><p className="mt-3 text-xs text-white/35">Киноны мэдээлэл: Cinemeta community catalog</p></aside>
    </div>
  </main>;
}
