import MovieSearch from "@/components/movie-search";
import VidnextBrowser from "@/components/vidnext-browser";
export default async function SearchPage({searchParams}:{searchParams:Promise<{type?:string;kind?:string}>}) {
 const params=await searchParams;
 const type=params.type==="series"?"series":"movie";
 const allowed=["popular","trending","top_rated","upcoming","now_playing"];
 const kind=allowed.includes(params.kind||"")?params.kind!:"popular";
 return <main className="min-h-screen">
  <MovieSearch initialType={type} initialKind={kind}/>
  <div className="border-t border-white/10"><VidnextBrowser/></div>
 </main>;
}
