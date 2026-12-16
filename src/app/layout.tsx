import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RAINY MOVIE — Монгол киноны сан",
  description: "Монгол хэл дээрх киноны мэдээлэл, тайлбар, үзвэрийн сан.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000")
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="mn"><body>{children}</body></html>;
}
