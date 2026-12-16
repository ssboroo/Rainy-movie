import Link from "next/link";
import { Search,Play,Sparkles,Film,Tv,ChevronRight,Star,Heart,Subtitles,Zap,Clapperboard } from "lucide-react";
import { getCatalog } from "@/lib/catalog";
import type { Movie } from "@/lib/types";
import { getVidnextMovies, getVidnextShows, getVidnextTrending, toMovie } from "@/lib/vidnext";

function PosterRow({title,eyebrow,items,href}:{title:string;eyebrow:string;items:Movie[];href:string}){
 return <section className="container mt-16">
  <div className="mb-6 flex items-end justify-between"><div><p className="mb-2 text-[10px] font-bold tracking-[.3em] text-[#f4b400]">{eyebrow}</p><h2 className="text-2xl font-bold md:text-3xl">{title}</h2></div><Link href={href} className="flex items-center gap-1 text-sm text-white/55 hover:text-[#f4b400]">Бүгдийг үзэх <ChevronRight size={16}/></Link></div>
  {items.length?<div className="poster-row">{items.slice(0,12).map(movie=><Link key={movie.id} href={"/"+(movie.type==="series"?"series":"movie")+"/"+movie.id} className="movie-card group min-w-0"><div className="poster relative rounded-xl border border-white/10"><img src={movie.poster||""} alt={movie.title} loading="lazy"/>{movie.rating? <span className="absolute left-2 top-2 rounded-md bg-black/80 px-2 py-1 text-[11px] font-bold text-[#ffc629]">★ {movie.rating.toFixed(1)}</span>:null}</div><h3 className="mt-3 line-clamp-1 text-sm font-semibold group-hover:text-[#ffc629]">{movie.title}</h3><p className="mt-1 text-xs text-white/45">{movie.year||"—"}</p></Link>)}</div>:<p className="text-sm text-white/35">Одоогоор мэдээлэл алга.</p>}
 </section>;
}
export default async function Home(){
 const [trendingFeed, addedFeed, sliderFeed, showsFeed, popular, topRated, upcoming, fallbackTrending, fallbackSeries] = await Promise.all([
  getVidnextTrending("week").catch(() => null),
  getVidnextMovies({ sort: "added" }).catch(() => null),
  getVidnextMovies({ slider: true }).catch(() => null),
  getVidnextShows().catch(() => null),
  getCatalog("popular","movie"),
  getCatalog("top_rated","movie"),
  getCatalog("upcoming","movie"),
  getCatalog("trending","movie"),
  getCatalog("trending","series")
 ]);
 const trending = (trendingFeed?.items || []).map(item => toMovie(item));
 const added = (addedFeed?.items || []).map(item => toMovie(item));
 const series = (showsFeed?.items || []).map(item => toMovie(item, "series"));
 const slider = (sliderFeed?.items || []).map(item => toMovie(item));
 const featured = slider[0] || trending[0] || popular.movies[0] || fallbackTrending.movies[0];
 const trendingMovies = trending.length ? trending : fallbackTrending.movies;
 const seriesMovies = series.length ? series : fallbackSeries.movies;
 return <main className="min-h-screen overflow-hidden pb-20">
  <header className="absolute inset-x-0 top-0 z-30 border-b border-white/10 bg-[#08090c]/65 backdrop-blur-xl"><div className="container flex h-[76px] items-center justify-between">
   <Link href="/" className="flex items-center gap-3"><span className="brand-mark"><Play size={21} fill="currentColor"/></span><span className="text-xl font-black tracking-[.16em]"><span className="text-white">RAINY</span><span className="ml-2 text-[#ffc629]">MOVIE</span></span></Link>
   <nav className="hidden items-center gap-8 text-sm text-white/70 lg:flex"><Link className="text-[#ffc629]" href="/">Нүүр</Link><a href="#movies">Кино</a><a href="#series">Цуврал</a><Link href="/my-list">Миний жагсаалт</Link></nav>
   <div className="flex items-center gap-3"><Link href="/search" className="flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm hover:border-[#ffc629]/70"><Search size={16}/><span className="hidden sm:inline">Кино хайх...</span></Link><Link href="/login" className="hidden rounded-full bg-[#ffc629] px-4 py-2 text-sm font-bold text-black sm:inline-flex">Нэвтрэх</Link></div>
  </div></header>
  <section className="hero relative flex min-h-[680px] items-end overflow-hidden pb-16 pt-32">
   {featured?.background&&<img src={featured.background} alt="" className="absolute inset-0 h-full w-full object-cover object-center opacity-60"/>}
   <div className="absolute inset-0 bg-gradient-to-r from-[#07090d] via-[#07090d]/75 to-transparent"/><div className="absolute inset-0 bg-gradient-to-t from-[#08090c] via-transparent to-black/30"/>
   <div className="container relative z-10 grid items-end gap-10 lg:grid-cols-[1fr_auto]">
    <div className="max-w-3xl"><p className="mb-5 flex items-center gap-2 text-xs font-bold tracking-[.32em] text-[#ffc629]"><Sparkles size={14}/> WATCH · ENJOY · DREAM</p><p className="mb-3 text-sm tracking-[.22em] text-white/60">ДЭЛХИЙН КИНОНЫ ЕРТӨНЦ</p><h1 className="max-w-3xl text-5xl font-black leading-[1.02] tracking-tight md:text-7xl">{featured?.title||"Таны киноны ертөнц"}</h1><p className="mt-5 max-w-xl text-sm leading-7 text-white/65 md:text-base">{featured?.overview||"Шинэ кино, цуврал болон дуртай бүтээлүүдээ нэг дороос нээгээрэй."}</p>
     <div className="mt-7 flex flex-wrap gap-3"><Link href={featured?"/movie/"+featured.id:"/search"} className="flex items-center gap-2 rounded-full bg-[#ffc629] px-6 py-3 font-bold text-black transition hover:bg-[#ffda68]"><Play size={17} fill="currentColor"/> Дэлгэрэнгүй</Link><Link href="/search" className="glass flex items-center gap-2 rounded-full px-6 py-3 font-semibold"><Search size={17}/> Бүх кино хайх</Link></div>
     <div className="mt-8 flex flex-wrap gap-5 text-xs text-white/55"><span className="flex items-center gap-2"><Film size={16} className="text-[#ffc629]"/> Автомат каталог</span><span className="flex items-center gap-2"><Subtitles size={16} className="text-[#ffc629]"/> Монгол хадмалын дэмжлэг</span><span className="flex items-center gap-2"><Zap size={16} className="text-[#ffc629]"/> Шуурхай хайлт</span></div>
    </div>
    <div className="hidden gap-3 xl:flex">{popular.movies.slice(0,3).map(m=><Link href={"/movie/"+m.id} key={m.id} className="w-28 rotate-2 transition hover:-translate-y-3 hover:rotate-0"><img src={m.poster||""} alt={m.title} className="aspect-[2/3] rounded-xl border border-white/20 object-cover shadow-2xl"/><p className="mt-2 line-clamp-1 text-xs text-white/70">{m.title}</p></Link>)}</div>
   </div>
  </section>
  <section className="container mt-2"><div className="grid grid-cols-2 gap-3 sm:grid-cols-4"><Link href="/search?type=movie" className="feature-tile"><Film className="text-[#ffc629]"/><span>Киноны сан</span><small>Бүх төрлийн кино</small></Link><Link href="/search?type=series" className="feature-tile"><Tv className="text-[#ffc629]"/><span>Цувралууд</span><small>Олон ангит бүтээл</small></Link><Link href="/my-list" className="feature-tile"><Heart className="text-[#ffc629]"/><span>Миний жагсаалт</span><small>Дуртайгаа хадгал</small></Link><Link href="/search" className="feature-tile"><Clapperboard className="text-[#ffc629]"/><span>Нээж үзэх</span><small>Шинэ бүтээл хайх</small></Link></div></section>
  <div id="movies"><PosterRow title="Тренд болж буй кино" eyebrow="TRENDING NOW" items={trendingMovies} href="/search?kind=trending"/></div>
  <PosterRow title="Шинээр нэмэгдсэн" eyebrow="JUST ADDED" items={added.length ? added : upcoming.movies} href="/search?kind=added"/>
  <PosterRow title="Олны үзэх дуртай" eyebrow="POPULAR MOVIES" items={popular.movies} href="/search?kind=popular"/>
  <PosterRow title="Өндөр үнэлгээтэй" eyebrow="TOP RATED" items={topRated.movies} href="/search?kind=top_rated"/>
  <div id="series"><PosterRow title="Цувралын ертөнц" eyebrow="TV SERIES" items={seriesMovies} href="/search?type=series"/></div>
  <footer className="container mt-24 border-t border-white/10 pt-8 text-sm text-white/40"><div className="flex flex-wrap justify-between gap-4"><span className="font-bold tracking-[.2em] text-[#ffc629]">RAINY MOVIE</span><span>WATCH · ENJOY · DREAM</span><span>© {new Date().getFullYear()} RAINY Studio</span></div><p className="mt-5 max-w-3xl text-xs leading-6">This product uses the TMDB API but is not endorsed or certified by TMDB. Киноны мэдээлэл болон постер нь холбогдсон metadata үйлчилгээний нөхцөлийн дагуу ашиглагдана.</p></footer>
 </main>;
}
