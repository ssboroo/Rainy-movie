"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {Search,LoaderCircle,ChevronLeft,ChevronRight,Film,Tv} from "lucide-react";
import type {Movie} from "@/lib/types";
type ApiResult={movies?:Movie[];page?:number;total_pages?:number;total_results?:number};
export default function MovieSearch({initialType="movie",initialKind="popular"}:{initialType?:"movie"|"series";initialKind?:string}){
 const [query,setQuery]=useState("");
 const [type,setType]=useState<"movie"|"series">(initialType);
 const [kind,setKind]=useState(initialKind);
 const [movies,setMovies]=useState<Movie[]>([]);
 const [page,setPage]=useState(1);
 const [totalPages,setTotalPages]=useState(1);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 useEffect(()=>{
  const controller=new AbortController();
  const timer=setTimeout(async()=>{
   setLoading(true);setError("");
   try{
    const url=query.trim()?"/api/search?q="+encodeURIComponent(query)+"&type="+type+"&page="+page:"/api/catalog?type="+type+"&kind="+kind+"&page="+page;
    const response=await fetch(url,{signal:controller.signal,cache:"no-store"});
    const data=await response.json() as ApiResult;
    if(!response.ok)throw new Error("Киноны санг ачаалж чадсангүй.");
    setMovies(current=>page===1?(data.movies||[]):[...current,...(data.movies||[])]);
    setTotalPages(data.total_pages||1);
   }catch(e){if(!controller.signal.aborted)setError(e instanceof Error?e.message:"Алдаа гарлаа.");}
   finally{if(!controller.signal.aborted)setLoading(false);}
  },query.trim()?350:0);
  return()=>{clearTimeout(timer);controller.abort();};
 },[query,type,kind,page]);
 function changeType(next:"movie"|"series"){setType(next);setPage(1);setMovies([]);}
 return <main className="container min-h-screen py-14">
  <Link href="/" className="text-sm text-white/50 hover:text-white">← Нүүр хуудас</Link>
  <p className="mt-10 text-xs font-bold tracking-[.3em] text-[#ffc629]">DISCOVER THE WORLD</p><h1 className="mt-3 text-4xl font-black">Киноны сан</h1>
  <div className="mt-7 flex flex-wrap gap-2"><button onClick={()=>changeType("movie")} className={`flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm ${type==="movie"?"border-[#ffc629] bg-[#ffc629] font-bold text-black":"border-white/15 text-white/65"}`}><Film size={16}/> Кино</button><button onClick={()=>changeType("series")} className={`flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm ${type==="series"?"border-[#ffc629] bg-[#ffc629] font-bold text-black":"border-white/15 text-white/65"}`}><Tv size={16}/> Цуврал</button></div>
  <div className="mt-5 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#111319] px-5 py-4 focus-within:border-[#ffc629]/60"><Search className="text-[#ffc629]"/><input value={query} onChange={e=>{setQuery(e.target.value);setPage(1);}} placeholder="Киноны нэр, англи эсвэл монгол нэрээр хайх..." className="w-full bg-transparent text-base outline-none placeholder:text-white/30"/>{loading&&<LoaderCircle className="animate-spin text-white/40"/>}</div>
  {!query.trim()&&<div className="mt-5 flex flex-wrap gap-2">{[["popular","Алдартай"],["trending","Тренд"],["top_rated","Өндөр үнэлгээтэй"],["upcoming","Шинэ"],["now_playing","Одоо гарч буй"]].map(([value,label])=><button key={value} onClick={()=>{setKind(value);setPage(1);setMovies([]);}} className={`rounded-full px-4 py-2 text-xs ${kind===value?"bg-white text-black":"bg-white/5 text-white/60 hover:bg-white/10"}`}>{label}</button>)}</div>}
  <div className="mt-7 flex items-center justify-between text-sm text-white/45"><span>{query.trim()?"Хайлтын үр дүн":"Каталогийн бүтээлүүд"}</span><span>{movies.length} кино</span></div>
  {error&&<p role="alert" className="mt-5 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-200">{error}</p>}
  <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">{movies.map(movie=><Link key={movie.id} href={"/"+(type==="series"?"series":"movie")+"/"+movie.id} className="movie-card group min-w-0"><div className="poster relative rounded-xl border border-white/10"><img src={movie.poster||""} alt={movie.title} loading="lazy"/>{movie.rating?<span className="absolute left-2 top-2 rounded bg-black/80 px-2 py-1 text-[11px] text-[#ffc629]">★ {movie.rating.toFixed(1)}</span>:null}</div><h2 className="mt-3 line-clamp-2 text-sm font-semibold group-hover:text-[#ffc629]">{movie.title}</h2><p className="mt-1 text-xs text-white/45">{movie.year||"—"}</p></Link>)}</div>
  {!loading&&movies.length===0&&!error&&<p className="mt-14 text-center text-sm text-white/40">{query?"Хайлтаар илэрц олдсонгүй.":"Каталог хоосон байна. TMDB API түлхүүр тохируулна уу."}</p>}
  {page<totalPages&&<div className="mt-10 flex justify-center"><button disabled={loading} onClick={()=>setPage(p=>p+1)} className="flex items-center gap-2 rounded-full border border-[#ffc629]/50 px-6 py-3 text-sm font-semibold text-[#ffc629] disabled:opacity-50">{loading?<LoaderCircle className="animate-spin" size={16}/>:<ChevronRight size={16}/>} Дараагийн кинонууд</button></div>}
 </main>;
}
