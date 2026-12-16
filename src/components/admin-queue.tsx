"use client";

import { useState } from "react";
type Movie = { id: string; titleEn: string; titleMn: string | null; descMn: string | null; posterUrl: string | null; year: number | null };
export default function AdminQueue() {
  const [token, setToken] = useState("");
  const [items, setItems] = useState<Movie[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function load() {
    setBusy(true); setMessage("");
    try { const r = await fetch("/api/admin/movies", { headers: { Authorization: `Bearer ${token}` } }); const d = await r.json(); if (!r.ok) throw new Error(d.error || "Ачаалж чадсангүй"); setItems(d.items); }
    catch (e) { setMessage(e instanceof Error ? e.message : "Алдаа"); } finally { setBusy(false); }
  }
  async function save(movie: Movie, action: "save" | "publish") {
    const r = await fetch("/api/admin/movies", { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ id: movie.id, titleMn: movie.titleMn, descMn: movie.descMn, action }) });
    const d = await r.json(); if (!r.ok) { setMessage(d.error || "Хадгалж чадсангүй"); return; }
    setItems(current => action === "publish" ? current.filter(item => item.id !== movie.id) : current.map(item => item.id === movie.id ? d.item : item));
    setMessage(action === "publish" ? "Нийтэллээ." : "Хадгаллаа.");
  }
  async function regenerate(id: string) {
    const r = await fetch(`/api/admin/movies/${id}/regenerate`, { method: "POST", headers: { Authorization: `Bearer ${token}` } });
    const d = await r.json(); if (!r.ok) { setMessage(d.error || "Дахин үүсгэж чадсангүй"); return; }
    setItems(current => current.map(item => item.id === id ? d.item : item)); setMessage("Мэдээллийг шинэчиллээ.");
  }
  return <section className="space-y-6">
    <div className="flex flex-wrap gap-3"><input type="password" value={token} onChange={e => setToken(e.target.value)} placeholder="ADMIN_TOKEN" className="min-w-0 flex-1 rounded-lg border border-white/15 bg-[#111319] px-4 py-3 text-sm"/><button onClick={load} disabled={!token || busy} className="rounded-lg bg-[#e50914] px-5 py-3 text-sm font-bold disabled:opacity-40">{busy ? "Уншиж байна..." : "Draft жагсаалт татах"}</button></div>
    {message && <p className="text-sm text-white/60">{message}</p>}
    {items.map(movie => <article key={movie.id} className="grid gap-4 rounded-xl border border-white/10 bg-[#111319] p-4 md:grid-cols-[110px_1fr]">
      <div className="aspect-[2/3] overflow-hidden rounded bg-black">{movie.posterUrl && <img src={movie.posterUrl} alt="" className="h-full w-full object-cover"/>}</div>
      <div className="space-y-3"><div><p className="text-xs text-white/40">{movie.titleEn} · {movie.year || "—"}</p><input value={movie.titleMn || ""} onChange={e => setItems(current => current.map(x => x.id === movie.id ? { ...x, titleMn: e.target.value } : x))} placeholder="Монгол гарчиг" className="mt-2 w-full rounded border border-white/15 bg-black/30 p-3 text-sm"/></div>
        <textarea value={movie.descMn || ""} onChange={e => setItems(current => current.map(x => x.id === movie.id ? { ...x, descMn: e.target.value } : x))} placeholder="Монгол тайлбар" rows={4} className="w-full rounded border border-white/15 bg-black/30 p-3 text-sm"/>
        <div className="flex flex-wrap gap-2"><button onClick={() => save(movie,"save")} className="rounded border border-white/20 px-4 py-2 text-xs">Хадгалах</button><button onClick={() => save(movie,"publish")} className="rounded bg-[#e50914] px-4 py-2 text-xs font-bold">Нийтлэх</button><button onClick={() => regenerate(movie.id)} className="rounded border border-white/20 px-4 py-2 text-xs">Дахин үүсгэх</button></div>
      </div>
    </article>)}
  </section>;
}
