# RAINY MOVIE

A cinematic, Mongolian-first movie discovery and watchlist platform. Includes a live metadata catalog, search, movie/series detail pages, local watchlists, controlled authorized-player integration, Supabase schema, and CI validation.

## Stack
- Next.js 15 App Router + TypeScript
- Tailwind CSS v4
- Cinemeta community metadata catalog (metadata only)
- Supabase PostgreSQL schema for profiles, watchlists, progress, and authorized sources
- Vercel deployment configuration

## Local setup
1. Install Node.js 20.11+.
2. Run npm install.
3. Copy .env.example to .env.local.
4. Run npm run dev, then open http://localhost:3000.

## Environment
- NEXT_PUBLIC_SITE_URL: canonical site URL.
- CINEMETA_BASE_URL: metadata catalog base URL.
- NEXT_PUBLIC_AUTHORIZED_PLAYER_TEMPLATE: optional HTTPS player URL template containing {id}.
- NEXT_PUBLIC_AUTHORIZED_PLAYER_HOSTS: comma-separated exact hostnames allowed for the player template.
- Supabase values are optional for the current local-first watchlist; schema is in supabase/schema.sql.

## Validation
- npm run typecheck
- npm run build
- npm run lint

## Content and licensing
Metadata APIs do not provide licensed full-length movie streams. Rainy Movie does not scrape, proxy, or resolve unauthorized streams. Configure only player URLs for content you own, have licensed, or are otherwise authorized to embed. Verify each upstream provider's terms before production use. Cinemeta is a community metadata source; its availability and catalog coverage are not guaranteed.

## Current scope
- [x] Cinematic Mongolian-first homepage
- [x] Automated metadata catalog with caching/revalidation
- [x] Movie search API and UI
- [x] Movie and series detail pages
- [x] Watchlist stored locally in the browser
- [x] Authorized iframe player configuration
- [x] Supabase SQL schema
- [x] GitHub Actions typecheck/build workflow
- [ ] Supabase authentication and cloud watchlist sync
- [ ] Subtitle provider integration and AI translation workflow
- [ ] Admin console and scheduled metadata ingestion
