import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/:path*", has: [{ type: "host", value: "www.kinomon.cc" }],
      destination: "https://kinomon.cc/:path*", permanent: true }];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.metahub.space" },
      { protocol: "https", hostname: "image.tmdb.org" },
      { protocol: "https", hostname: "images.unsplash.com" }
    ]
  }
};

export default nextConfig;
