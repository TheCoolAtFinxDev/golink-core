CREATE TABLE "DomainEventOutbox" (
 "id" TEXT PRIMARY KEY, "stream" TEXT NOT NULL, "envelope" JSONB NOT NULL,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "availableAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "publishedAt" TIMESTAMP(3), "attempts" INTEGER NOT NULL DEFAULT 0, "lastError" TEXT
);
CREATE INDEX "DomainEventOutbox_publishedAt_availableAt_createdAt_idx" ON "DomainEventOutbox" ("publishedAt", "availableAt", "createdAt");
CREATE TABLE "DomainEventReceipt" ("id" TEXT PRIMARY KEY, "processedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE "DomainEventCursor" ("subject" TEXT PRIMARY KEY, "version" INTEGER NOT NULL DEFAULT 0, "occurredAt" TIMESTAMP(3) NOT NULL);
CREATE TABLE "DomainEventFailure" (
 "stream" TEXT NOT NULL, "messageId" TEXT NOT NULL, "fields" JSONB NOT NULL,
 "attempts" INTEGER NOT NULL DEFAULT 0, "lastError" TEXT NOT NULL,
 "failedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "deadAt" TIMESTAMP(3), "replayedAt" TIMESTAMP(3),
 PRIMARY KEY ("stream", "messageId")
);

ALTER TABLE "BillerCollectionRailConfig" ADD COLUMN "eventVersion" INTEGER NOT NULL DEFAULT 0;
CREATE FUNCTION golink_biller_rail_outbox() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE event_id TEXT := gen_random_uuid()::text; biller RECORD;
BEGIN
 NEW."eventVersion" := CASE WHEN TG_OP = 'INSERT' THEN 1 ELSE OLD."eventVersion" + 1 END;
 SELECT * INTO STRICT biller FROM "Biller" WHERE id = NEW."billerId";
 INSERT INTO "DomainEventOutbox" (id, stream, envelope) VALUES (event_id, 'golink.collect.events',
  jsonb_build_object('id', event_id, 'type', 'collect.biller.rail_configured', 'source', 'collect-api',
   'occurredAt', clock_timestamp(), 'subject', 'biller:' || biller.id, 'version', NEW."eventVersion",
   'payload', jsonb_build_object('billerId', biller.id, 'organizationId', biller."organizationId",
    'billerName', biller.name, 'billerCode', biller.code, 'rail', NEW.rail, 'isActive', NEW."isActive", 'config', NEW.config)));
 RETURN NEW;
END $$;
CREATE TRIGGER golink_biller_rail_outbox_trigger BEFORE INSERT OR UPDATE ON "BillerCollectionRailConfig"
 FOR EACH ROW EXECUTE FUNCTION golink_biller_rail_outbox();
