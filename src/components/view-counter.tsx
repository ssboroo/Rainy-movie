"use client";
import { useEffect } from "react";
export default function ViewCounter({ slug }: { slug: string }) {
  useEffect(() => { void fetch(`/api/movies/${encodeURIComponent(slug)}/view`, { method: "POST", keepalive: true }); }, [slug]);
  return null;
}
