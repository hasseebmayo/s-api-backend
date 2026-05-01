-- CreateTable
CREATE TABLE "sync_product_map" (
    "id" SERIAL NOT NULL,
    "store1Domain" TEXT NOT NULL,
    "store2Domain" TEXT NOT NULL,
    "store1ProductId" TEXT NOT NULL,
    "store2ProductId" TEXT NOT NULL,
    "store1VariantId" TEXT,
    "store2VariantId" TEXT,
    "sku" TEXT,
    "vendor" TEXT,
    "matchingKey" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastSyncedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sync_product_map_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sync_run" (
    "id" SERIAL NOT NULL,
    "primaryStoreDomain" TEXT NOT NULL,
    "secondaryStoreDomain" TEXT NOT NULL,
    "totalMatched" INTEGER NOT NULL DEFAULT 0,
    "totalUpdated" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "message" TEXT,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sync_run_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sync_inventory_log" (
    "id" BIGSERIAL NOT NULL,
    "syncProductMapId" INTEGER,
    "syncRunId" INTEGER,
    "sourceStoreDomain" TEXT NOT NULL,
    "targetStoreDomain" TEXT NOT NULL,
    "sourceOrderId" TEXT,
    "sourceOrderName" TEXT,
    "sourceLineItemId" TEXT,
    "sourceProductId" TEXT,
    "sourceVariantId" TEXT,
    "targetProductId" TEXT,
    "targetVariantId" TEXT,
    "sku" TEXT,
    "quantityDelta" INTEGER NOT NULL,
    "sourceQuantityAfter" INTEGER,
    "targetQuantityBefore" INTEGER,
    "targetQuantityAfter" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "message" TEXT,
    "payload" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sync_inventory_log_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "sync_product_map_store1VariantId_idx" ON "sync_product_map"("store1VariantId");

-- CreateIndex
CREATE INDEX "sync_product_map_store2VariantId_idx" ON "sync_product_map"("store2VariantId");

-- CreateIndex
CREATE INDEX "sync_product_map_sku_idx" ON "sync_product_map"("sku");

-- CreateIndex
CREATE INDEX "sync_product_map_vendor_idx" ON "sync_product_map"("vendor");

-- CreateIndex
CREATE INDEX "sync_product_map_matchingKey_idx" ON "sync_product_map"("matchingKey");

-- CreateIndex
CREATE INDEX "sync_product_map_isActive_idx" ON "sync_product_map"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "sync_product_map_store1Domain_store1ProductId_store2Domain__key" ON "sync_product_map"("store1Domain", "store1ProductId", "store2Domain", "store2ProductId");

-- CreateIndex
CREATE INDEX "sync_run_status_idx" ON "sync_run"("status");

-- CreateIndex
CREATE INDEX "sync_run_startedAt_idx" ON "sync_run"("startedAt");

-- CreateIndex
CREATE INDEX "sync_inventory_log_syncProductMapId_idx" ON "sync_inventory_log"("syncProductMapId");

-- CreateIndex
CREATE INDEX "sync_inventory_log_syncRunId_idx" ON "sync_inventory_log"("syncRunId");

-- CreateIndex
CREATE INDEX "sync_inventory_log_sourceOrderId_idx" ON "sync_inventory_log"("sourceOrderId");

-- CreateIndex
CREATE INDEX "sync_inventory_log_sourceLineItemId_idx" ON "sync_inventory_log"("sourceLineItemId");

-- CreateIndex
CREATE INDEX "sync_inventory_log_sourceStoreDomain_idx" ON "sync_inventory_log"("sourceStoreDomain");

-- CreateIndex
CREATE INDEX "sync_inventory_log_targetStoreDomain_idx" ON "sync_inventory_log"("targetStoreDomain");

-- CreateIndex
CREATE INDEX "sync_inventory_log_status_idx" ON "sync_inventory_log"("status");

-- CreateIndex
CREATE INDEX "sync_inventory_log_createdAt_idx" ON "sync_inventory_log"("createdAt");

-- AddForeignKey
ALTER TABLE "sync_inventory_log" ADD CONSTRAINT "sync_inventory_log_syncProductMapId_fkey" FOREIGN KEY ("syncProductMapId") REFERENCES "sync_product_map"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sync_inventory_log" ADD CONSTRAINT "sync_inventory_log_syncRunId_fkey" FOREIGN KEY ("syncRunId") REFERENCES "sync_run"("id") ON DELETE SET NULL ON UPDATE CASCADE;
