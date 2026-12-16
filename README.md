# RAINY MOVIE

Монгол хэл дээрх киноны каталог, TMDB metadata ingest, редакторын хяналттай нийтлэл, PostgreSQL хайлт болон олон сервертэй iframe тоглуулагч.

## Архитектур
- Next.js 15 App Router + TypeScript + Tailwind CSS v4.
- PostgreSQL + Prisma ORM.
- Vercel deployment болон 20 минут тутмын Cron.
- Browser upstream Vidnext/TMDB/translation API руу шууд хүсэлт явуулахгүй. Каталог болон TMDB постерын өгөгдлийг server-side route-уудаар дамжуулна.
- Express/Vite тусдаа runtime болгон оруулаагүй: энэ repository болон Vercel deployment нь нэг Next.js application. Worker нь Node.js runtime бүхий хамгаалалттай Next route-аар ажиллана.

## Local setup
1. Node.js 20+ болон PostgreSQL бэлдэнэ.
2. `npm install`
3. `.env.example` файлыг `.env.local` болгон хуулж утгуудыг тохируулна.
4. `npx prisma generate`
5. `npm run db:migrate`
6. `npm run dev`

## Environment
- `TMDB_API_KEY`: TMDB v3 API key. Ingest worker болон каталог/хайлтын интеграцад зөвхөн сервер талд ашиглана. `NEXT_PUBLIC_*` болгохгүй, GitHub-д бодит түлхүүр оруулахгүй.
- `TMDB_API_READ_ACCESS_TOKEN`: TMDB v4 Read Access Token. v3 API key-ийн оронд сонголтоор ашиглаж болно.
- `DATABASE_URL`: PostgreSQL connection string.
- `CRON_SECRET`: Vercel Cron endpoint-ийн Bearer secret.
- `ADMIN_TOKEN`: /admin API хамгаалах secret. Browser-д зөвхөн админ нэвтрэх үед оруулна; source code-д хэзээ ч бүү хадгал.
- `TRANSLATE_API_URL`: LibreTranslate-compatible POST /translate endpoint.
- `TRANSLATE_API_KEY`: орчуулгын үйлчилгээ key шаарддаг бол.
- `INGEST_USER_AGENT`: Upstream API хүсэлтэд ашиглах танигдах User-Agent.
- `NEXT_PUBLIC_SITE_URL`: sitemap болон metadata-ийн canonical domain.

## Ingest worker
Vercel Cron нь `/api/cron/ingest` endpoint-ийг 20 минут тутам дуудаж, `Authorization: Bearer <CRON_SECRET>` шаарддаг.

Worker:
1. Vidnext feed-ээс шинэ киноны TMDB ID, IMDb ID болон embed холбоосыг авна.
2. `tmdbId` өмнө бүртгэгдсэн бол алгасна.
3. Шинэ мөрийг draft төлөвт оруулна.
4. TMDB API `/3/movie/{tmdbId}?language=en-US` endpoint-оос англи нэр, эх тайлбар, гарсан огноо, постерын замыг татна.
5. Нэр болон эхний хоёр өгүүлбэр тайлбарыг англиас Монгол руу хөрвүүлж, SHA-256 hash-аар TranslationCache-д хадгална.
6. TMDB постер болон Монгол тайлбар хоёулаа бэлэн болсон үед live болгоно. Олдоогүй эсвэл алдаа гарсан мөр draft хэвээр үлдэж дахин оролдоно.
7. TMDB болон орчуулгын 429 хариунд exponential backoff хэрэглэнэ.

Орчуулгын endpoint нь LibreTranslate-compatible JSON contract ашиглана: `{ q, source: "en", target: "mn", format: "text", api_key? }`, response `{ translatedText }`. TMDB түлхүүрийг зөвхөн server-side worker ашиглана.

## Routes
- `/`: 24 мөртэй, createdAt/id keyset pagination.
- `/kino/[slug]`: киноны дэлгэрэнгүй ба Vidnext/BingeAPI player.
- `/iluu-uzsen`: хамгийн их үзсэн.
- `/search?q=`: PostgreSQL full-text + ILIKE хайлт.
- `/admin`: draft queue, Монгол гарчиг/тайлбар засах, нийтлэх, metadata дахин үүсгэх.
- `/sitemap.xml`: зөвхөн live мөрүүд.
- `/api/cron/ingest`: хамгаалалттай ingest.
- `/api/movies`: keyset catalog API.
- `/api/poster/[tmdbId]`: TMDB poster-ийн server-side proxy.

## Deploy to Vercel
1. Repository-г Vercel-д холбоно.
2. PostgreSQL provision хийгээд `DATABASE_URL` тохируулна.
3. `TMDB_API_KEY`, `CRON_SECRET`, `ADMIN_TOKEN`, `TRANSLATE_API_URL`, шаардлагатай бол `TRANSLATE_API_KEY`, `NEXT_PUBLIC_SITE_URL` тохируулна.
4. Build command нь `prisma generate && next build`.
5. Deploy хийсний дараа `npx prisma migrate deploy`-г production database дээр нэг удаа ажиллуулна. Vercel build автоматаар production migration ажиллуулахгүй.
6. Cron ажиллаж эхэлсний дараа /admin дээр draft queue-г хянаж нийтэлнэ.

## Manual validation
- Production PostgreSQL, migration, cron secret болон translation provider тохируулах.
- Vercel account-ийн Cron frequency болон function duration-ийн plan хязгаарыг шалгах. 50 item ingest нь TMDB/translation response-оос хамаарч 60 секундээс урт үргэлжилж болно.
- Vidnext болон BingeAPI embed эрх, ажиллагаа, контентын лицензийг баталгаажуулах.
- Орчуулгын чанарыг Монгол редактороор шалгуулах.
- Production build, typecheck, ingest dry-run болон iframe fallback-ийг бодит браузерт шалгах.

## Content rights
Vidnext/BingeAPI embed endpoint-ууд нь өөрөө контент түгээх эрх олгохгүй. Зөвхөн эзэмшдэг, лицензтэй эсвэл ашиглах эрхтэй видео эх сурвалжийг нийтэлнэ. TMDB metadata болон зураг нь TMDB-ийн API нөхцөл, attribution шаардлагад захирагдана.
