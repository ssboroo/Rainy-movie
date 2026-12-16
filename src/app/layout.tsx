import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";
import DonationFooter from "@/components/donation-footer";

export const metadata: Metadata = {
  title: "KINOMON — Монгол киноны сан",
  description: "Монгол хэл дээрх киноны мэдээлэл, тайлбар, үзвэрийн сан.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000")
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="mn"><body>{children}<DonationFooter/></body></html>;
}
