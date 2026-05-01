import type { Job } from "bullmq";
import { JOB_STATUS } from "~/sync/constants";
import type {
  InitialSyncJobData,
  OrderFulfilledSyncJobData,
  OrderLineItemSyncInput,
} from "~/sync/types";
import prisma from "~/lib/prisma";
import {
  getStoreKeyByDomain,
  type StoreKey,
} from "~/lib/shopify";
import {
  adjustVariantQuantityByDelta,
  getVariantAvailableQuantity,
} from "~/sync/shopify-inventory";

function normalizeVariantCandidates(variantId?: string) {
  if (!variantId) {
    return [];
  }

  if (variantId.startsWith("gid://")) {
    const lastPart = variantId.split("/").pop();
    return lastPart ? [variantId, lastPart] : [variantId];
  }

  return [variantId, `gid://shopify/ProductVariant/${variantId}`];
}

function getDirectionalMap(
  sourceStoreDomain: string,
  sourceVariantId: string | undefined,
  map: {
    store1Domain: string;
    store2Domain: string;
    store1VariantId: string | null;
    store2VariantId: string | null;
  },
) {
  const variants = normalizeVariantCandidates(sourceVariantId);

  if (
    sourceStoreDomain === map.store1Domain &&
    map.store1VariantId &&
    variants.includes(map.store1VariantId)
  ) {
    return {
      targetStoreDomain: map.store2Domain,
      targetVariantId: map.store2VariantId,
    };
  }

  if (
    sourceStoreDomain === map.store2Domain &&
    map.store2VariantId &&
    variants.includes(map.store2VariantId)
  ) {
    return {
      targetStoreDomain: map.store1Domain,
      targetVariantId: map.store1VariantId,
    };
  }

  return null;
}

async function logSyncEntry(input: {
  syncRunId?: number;
  syncProductMapId?: number;
  sourceStoreDomain: string;
  targetStoreDomain: string;
  sourceOrderId?: string;
  sourceOrderName?: string;
  sourceLineItemId?: string;
  sourceVariantId?: string;
  targetVariantId?: string;
  quantityDelta: number;
  status: string;
  message?: string;
}) {
  await prisma.syncInventoryLog.create({
    data: {
      syncRunId: input.syncRunId,
      syncProductMapId: input.syncProductMapId,
      sourceStoreDomain: input.sourceStoreDomain,
      targetStoreDomain: input.targetStoreDomain,
      sourceOrderId: input.sourceOrderId,
      sourceOrderName: input.sourceOrderName,
      sourceLineItemId: input.sourceLineItemId,
      sourceVariantId: input.sourceVariantId,
      targetVariantId: input.targetVariantId,
      quantityDelta: input.quantityDelta,
      status: input.status,
      message: input.message,
    },
  });
}

export async function processInitialSyncJob(
  job: Job<InitialSyncJobData>,
) {
  const config = await prisma.config.findFirst({
    orderBy: { id: "asc" },
  });

  if (!config) {
    throw new Error("Config is missing. Run seed:config first.");
  }

  const store1Domain = config.primaryStoreDomain;

  const allDomains = await prisma.syncProductMap.findFirst({
    where: {
      OR: [{ store1Domain }, { store2Domain: store1Domain }],
    },
    select: {
      store1Domain: true,
      store2Domain: true,
    },
  });

  if (!allDomains) {
    return;
  }

  const secondaryStoreDomain =
    allDomains.store1Domain === store1Domain
      ? allDomains.store2Domain
      : allDomains.store1Domain;

  const syncRun = await prisma.syncRun.create({
    data: {
      primaryStoreDomain: store1Domain,
      secondaryStoreDomain,
      status: JOB_STATUS.processing,
      message: `Initial sync started by ${job.data.initiatedBy ?? "system"}`,
    },
  });

  let totalMatched = 0;
  let totalUpdated = 0;
  let cursor: number | undefined;
  const pageSize = 250;

  try {
    while (true) {
      const mappings = await prisma.syncProductMap.findMany({
        where: {
          isActive: true,
          OR: [
            {
              store1Domain: store1Domain,
              store2Domain: secondaryStoreDomain,
            },
            {
              store1Domain: secondaryStoreDomain,
              store2Domain: store1Domain,
            },
          ],
        },
        orderBy: { id: "asc" },
        take: pageSize,
        ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      });

      if (mappings.length === 0) {
        break;
      }

      for (const mapping of mappings) {
        totalMatched += 1;

        const primaryVariantId =
          mapping.store1Domain === store1Domain
            ? mapping.store1VariantId
            : mapping.store2VariantId;

        const targetVariantId =
          mapping.store1Domain === store1Domain
            ? mapping.store2VariantId
            : mapping.store1VariantId;

        if (!primaryVariantId || !targetVariantId) {
          await logSyncEntry({
            syncRunId: syncRun.id,
            syncProductMapId: mapping.id,
            sourceStoreDomain: store1Domain,
            targetStoreDomain: secondaryStoreDomain,
            sourceVariantId: primaryVariantId ?? undefined,
            targetVariantId: targetVariantId ?? undefined,
            quantityDelta: 0,
            status: JOB_STATUS.skipped,
            message: "Mapping has missing variant ids",
          });
          continue;
        }

        try {
          const primaryStore = getStoreKeyByDomain(store1Domain);
          const targetStore = getStoreKeyByDomain(secondaryStoreDomain);
          const primaryQty = await getVariantAvailableQuantity(
            primaryStore,
            primaryVariantId,
          );
          const targetQty = await getVariantAvailableQuantity(
            targetStore,
            targetVariantId,
          );

          const delta = primaryQty.available - targetQty.available;

          if (delta === 0) {
            await logSyncEntry({
              syncRunId: syncRun.id,
              syncProductMapId: mapping.id,
              sourceStoreDomain: store1Domain,
              targetStoreDomain: secondaryStoreDomain,
              sourceVariantId: primaryVariantId,
              targetVariantId,
              quantityDelta: 0,
              status: JOB_STATUS.skipped,
              message: "Already in sync",
            });
            continue;
          }

          await adjustVariantQuantityByDelta(targetStore, targetVariantId, delta);
          totalUpdated += 1;

          await prisma.syncProductMap.update({
            where: { id: mapping.id },
            data: { lastSyncedAt: new Date() },
          });

          await logSyncEntry({
            syncRunId: syncRun.id,
            syncProductMapId: mapping.id,
            sourceStoreDomain: store1Domain,
            targetStoreDomain: secondaryStoreDomain,
            sourceVariantId: primaryVariantId,
            targetVariantId,
            quantityDelta: delta,
            status: JOB_STATUS.success,
            message: "Aligned secondary quantity to primary store",
          });
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          await logSyncEntry({
            syncRunId: syncRun.id,
            syncProductMapId: mapping.id,
            sourceStoreDomain: store1Domain,
            targetStoreDomain: secondaryStoreDomain,
            sourceVariantId: primaryVariantId,
            targetVariantId,
            quantityDelta: 0,
            status: JOB_STATUS.failed,
            message,
          });
        }
      }

      cursor = mappings[mappings.length - 1]?.id;
    }

    await prisma.syncRun.update({
      where: { id: syncRun.id },
      data: {
        status: JOB_STATUS.success,
        totalMatched,
        totalUpdated,
        finishedAt: new Date(),
        message: "Initial sync completed",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    await prisma.syncRun.update({
      where: { id: syncRun.id },
      data: {
        status: JOB_STATUS.failed,
        totalMatched,
        totalUpdated,
        finishedAt: new Date(),
        message,
      },
    });

    throw error;
  }
}

async function processLineItem(
  lineItem: OrderLineItemSyncInput,
  payload: OrderFulfilledSyncJobData,
) {
  if (!lineItem.variantId || lineItem.quantity <= 0) {
    return;
  }

  const variantCandidates = normalizeVariantCandidates(lineItem.variantId);

  const mapping = await prisma.syncProductMap.findFirst({
    where: {
      isActive: true,
      OR: [
        {
          store1Domain: payload.sourceStoreDomain,
          store1VariantId: { in: variantCandidates },
        },
        {
          store2Domain: payload.sourceStoreDomain,
          store2VariantId: { in: variantCandidates },
        },
      ],
    },
  });

  if (!mapping) {
    return;
  }

  const direction = getDirectionalMap(
    payload.sourceStoreDomain,
    lineItem.variantId,
    mapping,
  );

  if (!direction || !direction.targetVariantId) {
    await logSyncEntry({
      syncProductMapId: mapping.id,
      sourceStoreDomain: payload.sourceStoreDomain,
      targetStoreDomain:
        payload.sourceStoreDomain === mapping.store1Domain
          ? mapping.store2Domain
          : mapping.store1Domain,
      sourceOrderId: payload.sourceOrderId,
      sourceOrderName: payload.sourceOrderName,
      sourceLineItemId: lineItem.lineItemId,
      sourceVariantId: lineItem.variantId,
      quantityDelta: -Math.abs(lineItem.quantity),
      status: JOB_STATUS.skipped,
      message: "Mapping found but target variant id missing",
    });

    return;
  }

  const targetStore: StoreKey = getStoreKeyByDomain(direction.targetStoreDomain);
  const quantityDelta = -Math.abs(lineItem.quantity);

  try {
    await adjustVariantQuantityByDelta(
      targetStore,
      direction.targetVariantId,
      quantityDelta,
    );

    await prisma.syncProductMap.update({
      where: { id: mapping.id },
      data: { lastSyncedAt: new Date() },
    });

    await logSyncEntry({
      syncProductMapId: mapping.id,
      sourceStoreDomain: payload.sourceStoreDomain,
      targetStoreDomain: direction.targetStoreDomain,
      sourceOrderId: payload.sourceOrderId,
      sourceOrderName: payload.sourceOrderName,
      sourceLineItemId: lineItem.lineItemId,
      sourceVariantId: lineItem.variantId,
      targetVariantId: direction.targetVariantId,
      quantityDelta,
      status: JOB_STATUS.success,
      message: "Inventory deducted on secondary store",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    await logSyncEntry({
      syncProductMapId: mapping.id,
      sourceStoreDomain: payload.sourceStoreDomain,
      targetStoreDomain: direction.targetStoreDomain,
      sourceOrderId: payload.sourceOrderId,
      sourceOrderName: payload.sourceOrderName,
      sourceLineItemId: lineItem.lineItemId,
      sourceVariantId: lineItem.variantId,
      targetVariantId: direction.targetVariantId,
      quantityDelta,
      status: JOB_STATUS.failed,
      message,
    });

    throw error;
  }
}

export async function processOrderFulfilledJob(
  job: Job<OrderFulfilledSyncJobData>,
) {
  for (const lineItem of job.data.lineItems) {
    await processLineItem(lineItem, job.data);
  }
}
