ALTER TABLE "Movie" ADD COLUMN "descEn" TEXT;
UPDATE "Movie" SET "retryAt" = NULL, "ingestTries" = 0
WHERE "status" = 'live' AND "retryAt" > CURRENT_TIMESTAMP + INTERVAL '5 minutes';
