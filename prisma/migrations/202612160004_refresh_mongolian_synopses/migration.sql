-- Retry the existing catalog after the translation provider configuration changes.
UPDATE "Movie"
SET "retryAt" = NULL, "ingestTries" = 0
WHERE "status" IN ('live', 'draft') AND "retryAt" IS NOT NULL;
