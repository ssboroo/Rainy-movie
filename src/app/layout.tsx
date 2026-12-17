import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";
import Link from "next/link";
import Script from "next/script";
import PwaRegister from "@/components/pwa-register";
import SiteHeader from "@/components/site-header";

export const metadata: Metadata = {
  title: "KINOMON — Монгол киноны сан",
  description: "Монгол хэл дээрх киноны мэдээлэл, тайлбар, үзвэрийн сан.",
  applicationName: "KINOMON",
  appleWebApp: { capable: true, title: "KINOMON", statusBarStyle: "black-translucent" },
  icons: { icon: "/icon-192.png", apple: "/icon-192.png" },
  metadataBase: new URL("https://kinomon.cc")
};

export const viewport: Viewport = { themeColor: "#08090c", viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="mn"><body><Script src="https://www.googletagmanager.com/gtag/js?id=G-P6PBJ2G5LL" strategy="afterInteractive"/>
    <Script id="kinomon-analytics" strategy="afterInteractive">{`
      if (location.hostname === "kinomon.cc") {
        window.dataLayer = window.dataLayer || [];
        function gtag() { window.dataLayer.push(arguments); }
        gtag("js", new Date());
        gtag("config", "G-P6PBJ2G5LL", { allow_google_signals: false, allow_ad_personalization_signals: false });
      }
    `}</Script>
    <PwaRegister/><SiteHeader/>{children}
    <footer className="border-t border-white/10 bg-[#101014] px-5 py-7">
      <div className="mx-auto max-w-[1440px] md:px-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-bold">2026 Created by Boro</p>
          <Link href="/medeelel" className="text-xs text-white/65 hover:text-white">Сайтын тухай</Link>
        </div>
      </div>
    </footer>
  </body></html>;
}
