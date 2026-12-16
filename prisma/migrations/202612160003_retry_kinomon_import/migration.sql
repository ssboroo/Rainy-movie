-- Make movies deferred by the previous translation quota eligible on the next run.
UPDATE "Movie"
SET "retryAt" = NULL, "ingestTries" = 0
WHERE "retryAt" IS NOT NULL
  AND "status" IN ('live', 'draft')
  AND "metadataVersion" IS NULL;
