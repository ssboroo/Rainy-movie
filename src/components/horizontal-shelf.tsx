"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useId, useRef, type ReactNode } from "react";

export default function HorizontalShelf({ title, href, children }: { title: string; href?: string; children: ReactNode }) {
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  function scroll(direction: number) {
    const rail = list.current;
    if (!rail) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rail.scrollBy({ left: direction * rail.clientWidth * 0.85, behavior: reducedMotion ? "instant" : "smooth" });
  }
  return <section aria-labelledby={id} className="min-w-0">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h2 id={id} className="text-xl font-extrabold md:text-2xl">{title}</h2>
      <div className="flex items-center gap-2 text-xs">
        {href && <Link href={href} className="mr-1 text-white/70 hover:text-white">Бүгдийг үзэх</Link>}
        <button type="button" onClick={() => scroll(-1)} aria-label={`${title} өмнөх`} className="rounded-full border border-white/20 p-1.5 hover:bg-white/15"><ChevronLeft size={18}/></button>
        <button type="button" onClick={() => scroll(1)} aria-label={`${title} дараах`} className="rounded-full border border-white/20 p-1.5 hover:bg-white/15"><ChevronRight size={18}/></button>
      </div>
    </div>
    <ul ref={list} aria-label={title} tabIndex={0} className="shelf-rail flex snap-x gap-3 overflow-x-auto overscroll-x-contain pb-1 focus-visible:outline-2 sm:gap-4 [&>li]:w-[42%] [&>li]:max-w-48 [&>li]:shrink-0 [&>li]:snap-start sm:[&>li]:w-[26%] lg:[&>li]:w-[17%]">
      {children}
    </ul>
  </section>;
}
