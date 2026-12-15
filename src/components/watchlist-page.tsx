"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Trash2 } from "lucide-react";
type Saved = {id:string;title:string};
export default function WatchlistPage(){
 const [items,setItems]=useState<Saved[]>([]);
 useEffect(()=>{try{setItems(JSON.parse(localStorage.getItem("rainy-watchlist")||"[]"));}catch{}},[]);
 function remove(id:string){const next=items.filter(x=>x.id!==id);setItems(next);localStorage.setItem("rainy-watchlist",JSON.stringify(next));}
 return <main className="container min-h-screen py-14"><Link href="/" className="text-sm text-white/50">← Нүүр хуудас</Link><div className="mt-10 flex items-center gap-3"><Bookmark className="text-[#d6ad68]"/><h1 className="text-4xl font-black">Миний жагсаалт</h1></div>{items.length===0?<p className="mt-10 text-white/45">Таны жагсаалт хоосон байна. Киноны дэлгэрэнгүй хуудаснаас хадгалаарай.</p>:<div className="mt-8 grid gap-3">{items.map(item=><div key={item.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-[#111319] p-4"><Link href={`/movie/${item.id}`} className="font-semibold hover:text-[#d6ad68]">{item.title}</Link><button onClick={()=>remove(item.id)} aria-label="Жагсаалтаас хасах" className="rounded-lg p-2 text-white/40 hover:bg-white/5 hover:text-red-300"><Trash2 size={18}/></button></div>)}</div>}</main>
}
