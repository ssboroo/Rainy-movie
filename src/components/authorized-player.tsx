"use client";
import { useMemo } from "react";
import { MonitorPlay } from "lucide-react";

export default function AuthorizedPlayer({ id }: { id: string }) {
  const src = useMemo(() => {
    const template = process.env.NEXT_PUBLIC_AUTHORIZED_PLAYER_TEMPLATE;
    if (!template || !template.includes("{id}")) return null;
    try {
      const url = new URL(template.replaceAll("{id}", encodeURIComponent(id)));
      const allowed = (process.env.NEXT_PUBLIC_AUTHORIZED_PLAYER_HOSTS || "").split(",").map(v=>v.trim()).filter(Boolean);
      if (url.protocol !== "https:" || !allowed.includes(url.hostname)) return null;
      return url.toString();
    } catch { return null; }
  }, [id]);
  if (!src) return <div className="flex aspect-video flex-col items-center justify-center gap-4 rounded-2xl border border-white/10 bg-[#111319] px-6 text-center"><MonitorPlay size={42} className="text-[#d6ad68]"/><h2 className="text-xl font-bold">Видео эх сурвалж холбогдоогүй</h2><p className="max-w-lg text-sm leading-6 text-white/45">Энэ киноны metadata бэлэн байна. Видео үзүүлэхийн тулд өөрийн эзэмшдэг эсвэл embed хийх зөвшөөрөлтэй HTTPS player-ийн template болон hostname-ийг тохируулна уу.</p></div>;
  return <div className="aspect-video overflow-hidden rounded-2xl border border-white/10 bg-black"><iframe src={src} title="Authorized movie player" className="h-full w-full" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/></div>;
}
