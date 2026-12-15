CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX "Bug_title_trgm" ON "Bug" USING GIN (title gin_trgm_ops);
CREATE INDEX "Bug_description_trgm" ON "Bug" USING GIN (description gin_trgm_ops);

-- Backfill existing version 1 widget diagnostics. Keep the canonical format
-- aligned with evidenceSignature in services/similarity.ts.
WITH samples AS (
 SELECT "bugId", evidence->'failures'->-1 AS failure,
        evidence->'errors'->>-1 AS error, evidence->>'path' AS path
 FROM "BugContext" WHERE evidence->>'version' = '1'
), keys AS (
 SELECT "bugId", CASE
 WHEN failure IS NOT NULL THEN (failure->>'method') || ' ' || (failure->>'route') || ' ' || (failure->>'status')
 WHEN error IS NOT NULL THEN error || ' ' || path END AS key FROM samples
)
UPDATE "Bug" b SET signature = encode(sha256(convert_to(lower(keys.key),'UTF8')),'hex')
FROM keys WHERE b.id=keys."bugId" AND b.signature IS NULL AND keys.key IS NOT NULL;
