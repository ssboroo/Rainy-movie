import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";
import Link from "next/link";
import PwaRegister from "@/components/pwa-register";
import SiteHeader from "@/components/site-header";

export const metadata: Metadata = {
  title: "KINOMON — Монгол киноны сан",
  description: "Монгол хэл дээрх киноны мэдээлэл, тайлбар, үзвэрийн сан.",
  applicationName: "KINOMON",
  appleWebApp: { capable: true, title: "KINOMON", statusBarStyle: "black-translucent" },
  icons: { icon: "/icon-192.png", apple: "/icon-192.png" },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000")
};

export const viewport: Viewport = { themeColor: "#08090c", viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="mn"><body><PwaRegister/><SiteHeader/>{children}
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
