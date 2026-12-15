# RAINY MOVIE

A cinematic, Mongolian-first movie discovery and watchlist platform. The first release focuses on reliable metadata discovery, searchable catalogs, movie detail pages, user watchlists, and a safe player integration for video sources that the operator is authorized to embed.

## Stack
- Next.js 15 App Router + TypeScript
- Tailwind CSS
- Supabase PostgreSQL (optional for local demo; schema in `supabase/schema.sql`)
- Cinemeta metadata API with optional TMDB enrichment
- Authorized iframe provider integration

## Requirements
- Node.js 20.11+
- npm 10+

## Setup
1. `npm install`
2. Copy `.env.example` to `.env.local`
3. Set `NEXT_PUBLIC_SITE_URL` and optional `TMDB_API_KEY`, Supabase credentials.
4. `npm run dev`

Open http://localhost:3000.

## Important content policy
Metadata providers supply metadata, not licensed full-length movie streams. This app does not scrape, proxy, or discover unauthorized movie streams. Add only video/embed URLs for content you own, have licensed, or are otherwise authorized to distribute. Provider integrations must comply with their terms and applicable law.

## Scripts
- `npm run dev` — local development
- `npm run build` — production build
- `npm run start` — production server
- `npm run lint` — ESLint
- `npm run typecheck` — TypeScript checks

## Environment variables
See `.env.example`.
