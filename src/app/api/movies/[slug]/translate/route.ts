import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
const pending = new Map<string, Promise<string>>();

async function translate(endpoint: URL, token: string, movie: { id: string; descEn: string }) {
  const response = await fetch(endpoint, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, text: movie.descEn }),
    signal: AbortSignal.timeout(16_000), cache: "no-store"
  });
  if (!response.ok) throw new Error("Translation service unavailable");
  const result = await response.json() as { ok?: boolean; translation?: unknown };
  const translation = typeof result.translation === "string" ? result.translation.trim() : "";
  if (!result.ok || !/[А-Яа-яЁёӨөҮү]/u.test(translation) || translation.length > 12_000) {
    throw new Error("Invalid translation");
  }
  await prisma.movie.updateMany({
    where: { id: movie.id, descEn: movie.descEn, descMn: null },
    data: { descMn: translation }
  });
  return translation;
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const origin = request.headers.get("origin");
  if (origin && origin !== "https://kinomon.cc" && origin !== request.nextUrl.origin && origin !== process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "")) {
    return NextResponse.json({ error: "Хүсэлтийг зөвшөөрөхгүй." }, { status: 403 });
  }
  const { slug } = await params;
  const movie = await prisma.movie.findFirst({ where: { slug, status: "live" },
    select: { id: true, descEn: true, descMn: true } });
  if (!movie) return NextResponse.json({ error: "Кино олдсонгүй." }, { status: 404 });
  if (movie.descMn) return NextResponse.json({ translation: movie.descMn });
  if (!movie.descEn || movie.descEn.length > 5000) return NextResponse.json({ error: "Орчуулах тайлбар алга." }, { status: 422 });

  const configuredUrl = process.env.GOOGLE_TRANSLATE_SCRIPT_URL?.trim() || "";
  const endpoint = URL.canParse(configuredUrl) ? new URL(configuredUrl) : null;
  const token = process.env.GOOGLE_TRANSLATE_SCRIPT_TOKEN?.trim();
  if (!endpoint || endpoint.protocol !== "https:" || endpoint.hostname !== "script.google.com" ||
      !endpoint.pathname.startsWith("/macros/s/") || !endpoint.pathname.endsWith("/exec") || !token) {
    return NextResponse.json({ error: "Сайт доторх орчуулга хараахан холбогдоогүй." }, { status: 503 });
  }
  const existing = pending.get(movie.id);
  if (!existing && pending.size >= 4) return NextResponse.json({ error: "Орчуулга ачаалалтай байна." }, { status: 429 });
  const job = existing ?? translate(endpoint, token, { id: movie.id, descEn: movie.descEn })
    .finally(() => pending.delete(movie.id));
  pending.set(movie.id, job);
  try { return NextResponse.json({ translation: await job }); }
  catch { return NextResponse.json({ error: "Сайт дотор түр орчуулж чадсангүй." }, { status: 502 }); }
}
