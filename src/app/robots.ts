import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/auth/", "/login", "/search"] },
    sitemap: "https://kinomon.cc/sitemap.xml"
  };
}
