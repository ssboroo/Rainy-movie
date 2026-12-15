"use client";
import { useEffect, useState } from "react";
import { Bookmark } from "lucide-react";

export default function WatchlistButton({ id, title }: { id: string; title: string }) {
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    try { const list = JSON.parse(localStorage.getItem("rainy-watchlist") || "[]") as {id:string;title:string}[]; setSaved(list.some(item=>item.id===id)); } catch {}
  }, [id]);
  function toggle() {
    let list: {id:string;title:string}[] = [];
    try { list = JSON.parse(localStorage.getItem("rainy-watchlist") || "[]"); } catch {}
    const next = saved ? list.filter(item=>item.id!==id) : [...list.filter(item=>item.id!==id), {id,title}];
    localStorage.setItem("rainy-watchlist", JSON.stringify(next));
    setSaved(!saved);
  }
  return <button onClick={toggle} className={`flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition ${saved ? "border-[#d6ad68] bg-[#d6ad68]/10 text-[#e8c78f]" : "border-white/20 text-white/80 hover:border-white/50"}`}><Bookmark size={16} fill={saved ? "currentColor" : "none"}/>{saved ? "Жагсаалтад нэмэгдсэн" : "Миний жагсаалт"}</button>;
}
