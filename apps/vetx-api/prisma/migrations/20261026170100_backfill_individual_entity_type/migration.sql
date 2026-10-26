-- Separate from the ADD VALUE migration: Postgres won't let a new enum value
-- be used in the transaction that added it.
UPDATE "KycCase" SET "kybEntityType" = 'INDIVIDUAL'
WHERE "subjectType" = 'INDIVIDUAL' AND "kybEntityType" IS NULL;
