import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";
import SiteHeader from "@/components/site-header";

export const metadata: Metadata = {
  title: "KINOMON — Монгол киноны сан",
  description: "Монгол хэл дээрх киноны мэдээлэл, тайлбар, үзвэрийн сан.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000")
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="mn"><body><SiteHeader/>{children}
    <footer className="border-t border-white/10 bg-[#101014] px-5 py-7">
      <div className="mx-auto max-w-[1440px] md:px-3">
        <p className="text-sm font-bold">Created by Boro 2026</p>
        <p className="mt-2 text-xs leading-5 text-white/55">This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
      </div>
    </footer>
  </body></html>;
}
