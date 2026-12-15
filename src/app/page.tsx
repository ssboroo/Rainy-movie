import Link from "next/link";
import { Search, Play, Sparkles, Film, Tv, ChevronRight, Star } from "lucide-react";
import { getCatalog } from "@/lib/catalog";

export default async function Home() {
  const [popular, series] = await Promise.all([getCatalog("top", "movie"), getCatalog("top", "series")]);
  const featured = popular.movies[2] || popular.movies[0];
  return <main className="min-h-screen pb-20">
    <header className="absolute inset-x-0 top-0 z-20 border-b border-white/10 bg-black/25 backdrop-blur-xl">
      <div className="container flex h-[76px] items-center justify-between">
        <Link href="/" className="text-xl font-black tracking-[.24em]"><span className="text-[#d6ad68]">RAINY</span><span className="ml-2 text-white">MOVIE</span></Link>
        <nav className="hidden items-center gap-8 text-sm text-white/70 md:flex"><Link href="/">Нүүр</Link><a href="#movies">Кино</a><a href="#series">Цуврал</a><Link href="/my-list">Миний жагсаалт</Link><a href="#about">Бидний тухай</a></nav>
        <Link href="/search" className="flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm hover:border-[#d6ad68]/60"><Search size={16}/> Хайх</Link>
      </div>
    </header>

    <section className="relative flex min-h-[690px] items-end overflow-hidden pb-20 pt-32">
      <div className="absolute inset-0">
        <img src={featured?.background || featured?.poster} alt="" className="h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#08090c] via-[#08090c]/75 to-transparent"/>
        <div className="absolute inset-0 bg-gradient-to-t from-[#08090c] via-transparent to-black/30"/>
      </div>
      <div className="container relative z-10 max-w-[1380px]">
        <div className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[.3em] text-[#d6ad68]"><Sparkles size={14}/> RAINY ORIGINAL DISCOVERY</div>
        <p className="mb-3 text-sm tracking-[.25em] text-white/55">КИНОНЫ ЕРТӨНЦӨД ТАВТАЙ МОРИЛ</p>
        <h1 className="max-w-3xl text-5xl font-black leading-[1.04] tracking-tight md:text-7xl">{featured?.title || "Таны дараагийн дуртай кино"}</h1>
        <p className="mt-6 max-w-xl text-base leading-7 text-white/65">{featured?.overview || "Шинэ кино, цуврал болон кино урлагийн ертөнцийг нэг дороос."}</p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link href={featured ? `/movie/${featured.id}` : "/search"} className="flex items-center gap-2 rounded-full bg-[#d6ad68] px-6 py-3 font-bold text-black transition hover:bg-[#edc987]"><Play size={17} fill="currentColor"/> Дэлгэрэнгүй</Link>
          <Link href="/search" className="glass flex items-center gap-2 rounded-full px-6 py-3 font-semibold"><Search size={17}/> Кино хайх</Link>
        </div>
        <div className="mt-10 flex items-center gap-5 text-sm text-white/50"><span className="flex items-center gap-2"><Film size={16}/> Автомат каталог</span><span className="flex items-center gap-2"><Star size={16} className="text-[#d6ad68]"/> Үнэлгээ, мэдээлэл</span></div>
      </div>
    </section>

    <section id="movies" className="container mt-4">
      <div className="mb-6 flex items-end justify-between"><div><p className="mb-2 text-xs tracking-[.25em] text-[#d6ad68]">DISCOVER</p><h2 className="text-2xl font-bold md:text-3xl">Тренд кинонууд</h2></div><Link href="/search" className="flex items-center gap-1 text-sm text-white/55 hover:text-white">Бүгдийг үзэх <ChevronRight size={16}/></Link></div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
        {popular.movies.slice(0,12).map(movie => <Link key={movie.id} href={`/movie/${movie.id}`} className="movie-card group min-w-0"><div className="poster rounded-xl border border-white/10"><img src={movie.poster || ""} alt={movie.title} loading="lazy"/><div className="absolute"/></div><h3 className="mt-3 truncate text-sm font-semibold group-hover:text-[#d6ad68]">{movie.title}</h3><p className="mt-1 text-xs text-white/45">{movie.year || "—"} {movie.rating ? ` · ★ ${movie.rating}` : ""}</p></Link>)}
      </div>
    </section>

    <section id="series" className="container mt-20">
      <div className="mb-6 flex items-end justify-between"><div><p className="mb-2 text-xs tracking-[.25em] text-[#d6ad68]">BINGE WATCH</p><h2 className="text-2xl font-bold md:text-3xl">Цувралууд</h2></div><Tv className="text-[#d6ad68]" size={25}/></div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
        {series.movies.slice(0,6).map(movie => <Link key={movie.id} href={`/series/${movie.id}`} className="movie-card group min-w-0"><div className="poster rounded-xl border border-white/10"><img src={movie.poster || ""} alt={movie.title} loading="lazy"/></div><h3 className="mt-3 truncate text-sm font-semibold group-hover:text-[#d6ad68]">{movie.title}</h3><p className="mt-1 text-xs text-white/45">{movie.year || "—"}</p></Link>)}
      </div>
    </section>
    <footer id="about" className="container mt-24 border-t border-white/10 pt-8 text-sm text-white/35"><div className="flex flex-wrap justify-between gap-4"><span className="font-bold tracking-[.2em] text-white/70">RAINY MOVIE</span><span>© {new Date().getFullYear()} RAINY Studio. Metadata provided by community sources.</span></div></footer>
  </main>;
}
