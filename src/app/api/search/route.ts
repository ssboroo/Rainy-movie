import { NextRequest, NextResponse } from "next/server";
import { searchMovies } from "@/lib/catalog";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q") || "";
  if (query.length > 100) return NextResponse.json({ error: "Хайлтын үг хэт урт байна." }, { status: 400 });
  const movies = await searchMovies(query);
  return NextResponse.json({ movies });
}
