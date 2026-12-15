# RAINY MOVIE

Premium cinematic movie and TV discovery platform with a Mongolian-first interface, inspired by the approved black-and-gold RAINY MOVIE brand direction.

## Stack
- Next.js 15 App Router + TypeScript
- Tailwind CSS v4
- TMDB API: trending, popular, top-rated, upcoming, now-playing, TV catalogs, search, posters and title details
- Cinemeta: optional community metadata/search fallback
- OMDb: optional title search enrichment
- Supabase: authentication, cloud watchlist and watch progress (configure separately)

## Local setup
1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Add API credentials (see below).
5. Run `npm run dev`, then open http://localhost:3000.

## API credentials
- `TMDB_API_READ_ACCESS_TOKEN` (recommended) or `TMDB_API_KEY`: required for the full TMDB catalog. Create a key in your TMDB account API settings.
- `OMDB_API_KEY`: optional; used to enrich title search results.
- `CINEMETA_BASE_URL`: optional community metadata fallback.
- Supabase environment variables are required for account login and cloud watchlist.

TMDB provides paginated catalog endpoints. The app fetches pages on demand instead of trying to download the entire global database into one request. The API supports up to 500 pages per upstream list endpoint; availability and results depend on provider coverage and terms. There is no single public API that contains every movie ever made.

## Catalog endpoints
- `/api/catalog?type=movie&kind=trending&page=1`
- `/api/catalog?type=movie&kind=popular&page=1`
- `/api/catalog?type=movie&kind=top_rated&page=1`
- `/api/catalog?type=movie&kind=upcoming&page=1`
- `/api/catalog?type=series&kind=trending&page=1`
- `/api/search?q=interstellar&type=movie&page=1`

## Validation
- `npm run typecheck`
- `npm run build`
- `npm run lint`

## Content, licensing and attribution
TMDB metadata and images are subject to TMDB's terms and attribution requirements. This product uses the TMDB API but is not endorsed or certified by TMDB. IMDb's commercial Graph API requires AWS Data Exchange subscription/access and is not enabled by default. Metadata APIs do not grant rights to stream full-length films. The app must only embed video sources that the operator owns, licenses, or is otherwise authorized to use; it does not scrape or proxy unauthorized streams.

## Current catalog features
- [x] Cinematic black-and-gold RAINY MOVIE responsive homepage
- [x] Paginated TMDB movie and TV catalogs
- [x] Trending, popular, top-rated, upcoming and airing categories
- [x] Search across TMDB and optional Cinemeta / OMDb
- [x] TMDB-backed detail lookup and poster/backdrop images
- [x] Watchlist UI and Supabase API foundation
- [x] Authorized iframe player foundation
- [ ] Configure production API keys and Supabase project secrets
- [ ] Verify CI typecheck/build and deploy to Vercel
