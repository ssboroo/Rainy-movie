"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

type Slide = { slug: string; title: string; description: string | null; image: string; year: number | null; genres: string[] };

export default function MovieHero({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const count = slides.length;

  useEffect(() => {
    if (paused || hovered || count < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIndex(current => (current + 1) % count), 6500);
    return () => window.clearInterval(timer);
  }, [count, hovered, paused, index]);

  const slide = slides[index % count];
  if (!slide) return null;
  const move = (offset: number) => setIndex(current => (current + offset + count) % count);

  return (
    <section aria-label="Шинэ, тренд кино" className="relative isolate flex min-h-[min(660px,76svh)] items-end overflow-hidden bg-[#130c10]"
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocusCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setHovered(true); }}
      onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setHovered(false); }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img key={slide.image} src={slide.image} alt="" fetchPriority={index === 0 ? "high" : "auto"}
        className="absolute inset-0 -z-20 h-full w-full object-cover object-[65%_center]" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#08090c] via-[#08090c]/75 to-transparent md:bg-gradient-to-r md:from-[#08090c] md:via-[#08090c]/75" />
      <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-end justify-between gap-6 px-5 pb-10 pt-32 md:px-8 md:pb-16">
        <div className="max-w-2xl">
          <p className="mb-2 text-xs font-extrabold text-red-300">Шинэ, тренд кино</p>
          <p className="mb-3 text-sm font-semibold text-white/75">{[slide.year, ...slide.genres.slice(0, 3)].filter(Boolean).join(" · ")}</p>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-7xl">{slide.title}</h1>
          {slide.description && <p className="mt-4 line-clamp-3 max-w-xl text-sm leading-7 text-white/80 md:text-base">{slide.description}</p>}
          <Link href={`/kino/${slide.slug}`} className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#e50914] px-5 py-3 text-sm font-extrabold text-white hover:bg-[#bc0810]">
            <Play size={16} fill="currentColor" aria-hidden="true" /> Кино үзэх
          </Link>
        </div>
        {count > 1 && <div className="flex items-center gap-2">
          <button className="hero-control" onClick={() => move(-1)} aria-label="Өмнөх кино"><ChevronLeft size={19} /></button>
          <span className="min-w-12 text-center text-sm tabular-nums text-white/85">{index + 1} / {count}</span>
          <button className="hero-control" onClick={() => move(1)} aria-label="Дараагийн кино"><ChevronRight size={19} /></button>
          <button className="hero-control" onClick={() => setPaused(!paused)} aria-label={paused ? "Слайд үргэлжлүүлэх" : "Слайд түр зогсоох"}>
            {paused ? <Play size={16} /> : <Pause size={16} />}
          </button>
        </div>}
      </div>
    </section>
  );
}
