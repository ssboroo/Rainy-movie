# KINOMON

Монгол хэл дээрх киноны каталог, TMDB metadata ingest, редакторын хяналттай нийтлэл, PostgreSQL хайлт болон олон сервертэй iframe тоглуулагч.

## Архитектур
- Next.js 15 App Router + TypeScript + Tailwind CSS v4.
- PostgreSQL + Prisma ORM.
- Northflank Docker deployment, managed PostgreSQL болон 20 минут тутмын Scheduled Job.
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
- `CRON_SECRET`: `/api/cron/ingest` endpoint-ийн Bearer secret. App болон Northflank Scheduled Job дээр ижил утга тохируулна.
- `ADMIN_TOKEN`: /admin API хамгаалах secret. Browser-д зөвхөн админ нэвтрэх үед оруулна; source code-д хэзээ ч бүү хадгал.
- `TRANSLATE_API_URL`: `https://openrouter.ai/api/v1/chat/completions`.
- `TRANSLATE_API_KEY`: OpenRouter API key (server-side secret).
- `TRANSLATE_MODEL`: `google/gemma-3-27b-it:free` (Gemma 3 27B).
- `INGEST_USER_AGENT`: Upstream API хүсэлтэд ашиглах танигдах User-Agent.
- `NEXT_PUBLIC_SITE_URL`: sitemap болон metadata-ийн canonical domain.

## Ingest worker
Northflank Scheduled Job нь `scripts/northflank-ingest.mjs`-г ажиллуулж, `APP_URL` болон `CRON_SECRET` ашиглан `/api/cron/ingest` endpoint-ийг 20 минут тутам дуудаж, `Authorization: Bearer <CRON_SECRET>` header илгээнэ.

Worker:
1. Vidnext feed-ээс шинэ киноны TMDB ID, IMDb ID болон embed холбоосыг авна.
2. `tmdbId` өмнө бүртгэгдсэн бол алгасна.
3. Шинэ мөрийг draft төлөвт оруулна.
4. TMDB API `/3/movie/{tmdbId}?language=en-US` endpoint-оос англи нэр, эх тайлбар, гарсан огноо, постерын замыг татна.
5. Нэр болон эхний хоёр өгүүлбэр тайлбарыг англиас Монгол руу хөрвүүлж, SHA-256 hash-аар TranslationCache-д хадгална.
6. TMDB постер болон Монгол тайлбар хоёулаа бэлэн болсон үед live болгоно. Олдоогүй эсвэл алдаа гарсан мөр draft хэвээр үлдэж дахин оролдоно.
7. TMDB болон орчуулгын 429 хариунд exponential backoff хэрэглэнэ.

Орчуулга OpenRouter Chat Completions API ашиглана. `openrouter/free` загварын router-оор үнэгүй загвар сонгож, Монгол хэлний орчуулгыг SHA-256 hash-аар кэшлэнэ. Хязгаар эсвэл алдаа гарвал кино draft хэвээр үлдэж дараагийн cron ажиллалтаар дахин оролдоно. TMDB болон OpenRouter түлхүүрүүд зөвхөн server-side worker ашиглана.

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

## Deploy to Northflank

### 1. PostgreSQL
1. Northflank project үүсгээд PostgreSQL service нэмнэ.
2. Database-ийн internal connection string-ийг авна. App service болон Cron Job хоёуланд нь ашиглах шаардлагагүй; зөвхөн app service-д `DATABASE_URL` тохируулна.
3. Database service-ээ app service-тэй ижил project-д байрлуулна.

### 2. Next.js App Service
1. GitHub repository `ssboroo/Rainy-movie`-г холбоно.
2. Build type: Dockerfile; Dockerfile path: `/Dockerfile`.
3. Port: `3000`; HTTP health check path: `/`.
4. Persistent storage шаардахгүй. Киноны metadata болон орчуулгын cache PostgreSQL-д хадгалагдана.
5. Дараах environment variables-ийг тохируулна: `DATABASE_URL`, `NEXT_PUBLIC_SITE_URL`, `TMDB_API_KEY` (эсвэл `TMDB_API_READ_ACCESS_TOKEN`), `CRON_SECRET`, `ADMIN_TOKEN`, `TRANSLATE_API_URL`, `TRANSLATE_API_KEY`, `TRANSLATE_MODEL`, `INGEST_USER_AGENT`.
6. Deploy хийхэд container эхлэхдээ `npx prisma migrate deploy` ажиллуулаад Next.js server-ийг 3000 порт дээр асаана.

### 3. Scheduled Job (20 минут тутам)
1. Northflank-д Scheduled Job үүсгээд app service-тэй ижил repository болон Dockerfile image ашиглана.
2. Container command override: `node scripts/northflank-ingest.mjs`.
3. Schedule: `*/20 * * * *` (UTC).
4. Job environment variables: `APP_URL=https://таны-app-домен` болон app service дээрхтэй ижил `CRON_SECRET`.
5. Job timeout-ийг 5 минут буюу түүнээс урт болгоно. Давхар job зэрэг ажиллуулахгүй байхаар concurrency-г 1 болгоно.

### 4. Domain ба шалгалт
1. App service-д custom domain холбоод HTTPS идэвхтэй болгоно.
2. `NEXT_PUBLIC_SITE_URL`-ийг яг тэр HTTPS домэйнээр тохируулна.
3. Deploy амжилттай болсны дараа `/`, `/sitemap.xml`, `/api/cron/ingest` endpoint-уудыг шалгана. Cron endpoint-ийг Bearer secret-гүй дуудахад 401 буцах нь зөв.
4. Эхний Scheduled Job-ийн log дээр HTTP 200 болон ingest тайлан гарсныг баталгаажуулна.

Northflank-д шилжсэний дараа Vercel Cron ашиглахгүй. `vercel.json`-ийг repository-оос хассан.

## Manual validation
- Production PostgreSQL, migration, cron secret болон translation provider тохируулах.
- Northflank Scheduled Job-ийн timeout болон concurrency хязгаарыг шалгах. 50 item ingest нь TMDB/translation response-оос хамаарч 60 секундээс урт үргэлжилж болно.
- Vidnext болон BingeAPI embed эрх, ажиллагаа, контентын лицензийг баталгаажуулах.
- Орчуулгын чанарыг Монгол редактороор шалгуулах.
- Northflank container build, production migration, Scheduled Job-ийн 20 минутын давтамж, ingest log болон iframe fallback-ийг бодит браузерт шалгах.

## Content rights
Vidnext/BingeAPI embed endpoint-ууд нь өөрөө контент түгээх эрх олгохгүй. Зөвхөн эзэмшдэг, лицензтэй эсвэл ашиглах эрхтэй видео эх сурвалжийг нийтэлнэ. TMDB metadata болон зураг нь TMDB-ийн API нөхцөл, attribution шаардлагад захирагдана.

## Монгол хадмал

Зөвшөөрөлтэй шууд HTTPS видео эх үүсвэрийг `AUTHORIZED_VIDEO_TEMPLATE`-д тохируулна. Загварын `{id}` хэсгийг киноны TMDB дугаараар солино. Админ `/admin/subtitles` дээр англи SRT эсвэл WebVTT файл оруулж, Монгол орчуулгыг хянаад кинонд нийтэлнэ. WebVTT нь HTML видео тоглуулагчийн «Монгол» сонголтод гарна. Vidnext iframe-ийн дотоод хадмалын тохиргоо нийлүүлэгчийн тоглуулагчид үлдэнэ.

Одоо ашиглаж буй Northflank орчинд `TRANSLATE_MODEL`-ийг `google/gemma-3-27b-it:free` болгоно. Дараагийн хуваарьт дуудлагууд шинэ кино болон өмнөх хувилбарын тайлбартай кинонуудыг ээлжлэн боловсруулна. Шинэ орчуулга бэлэн болох хүртэл өмнөх нийтлэл хэвээр харагдана.
