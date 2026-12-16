CREATE TYPE "MovieStatus" AS ENUM ('draft', 'live', 'broken');
CREATE TABLE "Movie" (
  "id" TEXT NOT NULL,
  "tmdbId" INTEGER NOT NULL,
  "imdb" TEXT,
  "slug" TEXT NOT NULL,
  "titleEn" TEXT NOT NULL,
  "titleMn" TEXT,
  "year" INTEGER,
  "quality" TEXT,
  "embedUrl" TEXT NOT NULL,
  "posterUrl" TEXT,
  "descMn" TEXT,
  "descSource" TEXT,
  "status" "MovieStatus" NOT NULL DEFAULT 'draft',
  "views" INTEGER NOT NULL DEFAULT 0,
  "retryAt" TIMESTAMP(3),
  "ingestTries" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Movie_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "TranslationCache" (
  "hash" TEXT NOT NULL,
  "sourceText" TEXT NOT NULL,
  "targetText" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "TranslationCache_pkey" PRIMARY KEY ("hash")
);
CREATE UNIQUE INDEX "Movie_tmdbId_key" ON "Movie"("tmdbId");
CREATE UNIQUE INDEX "Movie_slug_key" ON "Movie"("slug");
CREATE INDEX "Movie_status_createdAt_id_idx" ON "Movie"("status", "createdAt" DESC, "id" DESC);
CREATE INDEX "Movie_views_idx" ON "Movie"("views" DESC);
CREATE INDEX "Movie_retryAt_idx" ON "Movie"("retryAt");
CREATE INDEX "Movie_titleMn_idx" ON "Movie"("titleMn");
CREATE INDEX "Movie_titleEn_idx" ON "Movie"("titleEn");
CREATE INDEX "Movie_search_idx" ON "Movie" USING GIN (to_tsvector('simple', coalesce("titleMn", '') || ' ' || "titleEn"));
