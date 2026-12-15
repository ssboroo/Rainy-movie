import Link from "next/link";
import { notFound } from "next/navigation";
import { getMovie } from "@/lib/catalog";
import AuthorizedPlayer from "@/components/authorized-player";
export default async function SeriesPage({params}:{params:Promise<{id:string}>}){
 const {id}=await params; const series=await getMovie(id,"series"); if(!series) notFound();
 return <main className="container min-h-screen py-12"><Link href="/" className="text-sm text-white/50">← Нүүр хуудас</Link><div className="mt-10 grid gap-8 md:grid-cols-[220px_1fr]"><img src={series.poster||""} alt={series.title} className="w-full rounded-xl"/><div><p className="text-xs tracking-[.25em] text-[#d6ad68]">TV SERIES</p><h1 className="mt-3 text-4xl font-black">{series.title}</h1><p className="mt-5 leading-7 text-white/60">{series.overview}</p><div className="mt-8"><AuthorizedPlayer id={series.id}/></div></div></div></main>
}
