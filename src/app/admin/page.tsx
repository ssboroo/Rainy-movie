import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
export const dynamic="force-dynamic";
export default async function AdminPage(){
 const {supabase,user}=await requireAdmin();
 const [users,watchlist,progress,sources]=await Promise.all([
  supabase.from("profiles").select("id",{count:"exact",head:true}),
  supabase.from("watchlist").select("id",{count:"exact",head:true}),
  supabase.from("watch_progress").select("id",{count:"exact",head:true}),
  supabase.from("authorized_video_sources").select("id",{count:"exact",head:true})
 ]);
 const stats=[["Нийт хэрэглэгч",users.count??0],["Watchlist бичлэг",watchlist.count??0],["Үзэлтийн түүх",progress.count??0],["Видео эх сурвалж",sources.count??0]];
 return <main className="container min-h-screen py-14"><Link href="/" className="text-sm text-white/45">← Сайт руу буцах</Link><p className="mt-10 text-xs font-bold tracking-[.3em] text-[#d6ad68]">RAINY MOVIE / ADMIN</p><h1 className="mt-3 text-4xl font-black">Удирдлагын самбар</h1><p className="mt-2 text-sm text-white/45">Нэвтэрсэн админ: {user.email}</p><div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{stats.map(([label,value])=><div key={label} className="rounded-2xl border border-white/10 bg-[#111319] p-6"><p className="text-sm text-white/45">{label}</p><p className="mt-3 text-4xl font-black text-[#d6ad68]">{value}</p></div>)}</div><section className="mt-10 rounded-2xl border border-white/10 bg-[#111319] p-6"><h2 className="text-xl font-bold">Системийн тохиргоо</h2><p className="mt-3 text-sm leading-7 text-white/55">Видео эх сурвалжийг зөвхөн эрх эзэмшигчийн зөвшөөрөл, гэрээний лавлагаатайгаар бүртгэнэ. Supabase-ийн authorized_video_sources хүснэгтийг ашиглана. Админ хэрэглэгчийн эрхийг SQL-ээр итгэмжлэгдсэн owner тохируулна.</p><Link href="/admin/subtitles" className="mt-5 inline-flex rounded-full border border-[#d6ad68]/40 px-5 py-3 text-sm font-semibold text-[#e8c78f]">AI хадмалын ажлын хэсэг</Link></section></main>;
}
