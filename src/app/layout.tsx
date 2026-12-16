import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";

export const metadata: Metadata = {
  title: "KINOMON — Монгол киноны сан",
  description: "Монгол хэл дээрх киноны мэдээлэл, тайлбар, үзвэрийн сан.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000")
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="mn"><body>{children}<footer className="border-t border-white/10 px-4 py-6 text-center text-[11px] text-white/35">This product uses the TMDB API but is not endorsed or certified by TMDB.</footer></body></html>;
}
