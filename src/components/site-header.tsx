import Link from "next/link";
import CoffeeButton from "@/components/coffee-button";

export default function SiteHeader() {
  return <header className="sticky top-0 z-30 border-b border-white/10 bg-[#08090c]/95 backdrop-blur-xl">
    <div className="mx-auto flex min-h-16 max-w-[1440px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-2 md:px-8">
      <Link href="/" className="text-xl font-black tracking-[.16em]">KINO<span className="text-[#e50914]">MON</span></Link>
      <nav aria-label="Үндсэн цэс" className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-white/80 sm:gap-x-5 sm:text-sm">
        <CoffeeButton/>
        <Link href="/">Нүүр</Link>
        <Link href="/kinonuud">Кино</Link>
        <Link href="/series">Цуврал</Link>
        <Link href="/tv-show">ТВ шоу</Link>
        <Link href="/iluu-uzsen">Их үзсэн</Link>
        <Link href="/search">Хайлт</Link>
      </nav>
    </div>
  </header>;
}
