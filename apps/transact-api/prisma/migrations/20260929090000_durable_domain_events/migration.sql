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

ALTER TABLE "PaymentInstruction" ADD COLUMN "eventVersion" INTEGER NOT NULL DEFAULT 0,
 ADD COLUMN "eventPspReference" TEXT, ADD COLUMN "eventFailureReason" TEXT;

-- BEFORE trigger: the source row and snapshot always commit or roll back together.
-- Full snapshots allow a newer status to arrive before payment.created.
CREATE FUNCTION golink_payment_outbox() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE event_id TEXT := gen_random_uuid()::text; event_type TEXT; bill_id TEXT; ref TEXT; body JSONB;
BEGIN
 NEW."eventVersion" := CASE WHEN TG_OP = 'INSERT' THEN 1 ELSE OLD."eventVersion" + 1 END;
 event_type := CASE WHEN TG_OP = 'INSERT' THEN 'transact.payment.created' ELSE 'transact.payment.status_changed' END;
 bill_id := CASE WHEN jsonb_typeof(NEW.metadata->'billId') = 'string' AND btrim(NEW.metadata->>'billId') <> '' THEN NEW.metadata->>'billId' ELSE NULL END;
 IF bill_id IS NULL AND NEW."subscriptionId" IS NOT NULL THEN
   SELECT "billId" INTO bill_id FROM "Subscription" WHERE id = NEW."subscriptionId";
 END IF;
 SELECT "pspReference" INTO ref FROM "PaymentExecution" WHERE "paymentInstructionId" = NEW.id ORDER BY attempt DESC LIMIT 1;
 body := jsonb_build_object(
  'paymentId', NEW.id, 'billId', bill_id, 'merchantId', NEW."merchantId",
  'amount', round(NEW.amount * 100)::bigint, 'currency', btrim(NEW.currency),
  'createdAt', NEW."createdAt", 'rail', NEW.rail, 'status', NEW.status, 'newStatus', NEW.status,
  'previousStatus', CASE WHEN TG_OP = 'INSERT' THEN NULL ELSE OLD.status END,
  'sourceReference', NEW."sourceReference", 'pspReference', COALESCE(NEW."eventPspReference", ref),
  'failureReason', NEW."eventFailureReason"
 );
 INSERT INTO "DomainEventOutbox" (id, stream, envelope) VALUES (event_id, 'golink.transact.events',
  jsonb_build_object('id', event_id, 'type', event_type, 'source', 'transact-api',
   'occurredAt', clock_timestamp(), 'subject', 'payment:' || NEW.id, 'version', NEW."eventVersion", 'payload', body));
 RETURN NEW;
END $$;
CREATE TRIGGER golink_payment_outbox_trigger BEFORE INSERT OR UPDATE ON "PaymentInstruction"
 FOR EACH ROW EXECUTE FUNCTION golink_payment_outbox();
