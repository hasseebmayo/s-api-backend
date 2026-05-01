# Inventory Sync Module

This folder contains queue-based inventory sync logic for two Shopify stores using BullMQ + Redis.

## What It Does

- Runs initial quantity alignment from primary store to secondary store.
- Processes order fulfillment events and deducts inventory from the other store.
- Stores detailed sync logs in `sync_inventory_log`.
- Retries failed jobs automatically with exponential backoff.

## Folder Structure

- `constants.ts`: queue names and status values.
- `types.ts`: queue payload types.
- `redis.ts`: Redis connection shared by workers and queues.
- `queue.ts`: queue definitions and default job options.
- `jobs.ts`: helper functions to enqueue jobs.
- `shopify-inventory.ts`: Shopify GraphQL inventory read/adjust operations.
- `processor.ts`: business logic for initial sync and fulfillment sync.
- `worker.ts`: BullMQ workers.

## Required Env Variables

These are already validated by `src/env.ts`:

- `REDIS_URL`
- `SHOPIFY_1_DOMAIN`
- `SHOPIFY_2_DOMAIN`
- `SHOPIFY_1_CLIENT_KEY`
- `SHOPIFY_1_SECRET_KEY`
- `SHOPIFY_1_ACCESS_TOKEN`
- `SHOPIFY_2_CLIENT_KEY`
- `SHOPIFY_2_SECRET_KEY`
- `SHOPIFY_2_ACCESS_TOKEN`
- `SHOPIFY_1_LOCATION_ID`
- `SHOPIFY_2_LOCATION_ID`

Optional:

- `SYNC_WORKER_CONCURRENCY` (default is 5)

## Start Worker

Run in a separate process:

```bash
npm run sync:worker
```

## Enqueue Initial Sync

Use from your API/controller/service:

```ts
import { enqueueInitialSync } from "~/sync";

await enqueueInitialSync({ initiatedBy: "admin-user-id" });
```

## Enqueue Order Fulfillment Sync

Use when a fulfillment webhook is received:

```ts
import { enqueueOrderFulfilledSync } from "~/sync";

await enqueueOrderFulfilledSync({
  sourceStoreDomain: "store-a.myshopify.com",
  sourceOrderId: "12345",
  sourceOrderName: "#1001",
  fulfilledAt: new Date().toISOString(),
  lineItems: [
    {
      lineItemId: "line-1",
      variantId: "gid://shopify/ProductVariant/1234567890",
      quantity: 2,
    },
  ],
});
```

## Retry + Recovery Behavior

- Each job retries up to 8 attempts.
- Backoff strategy is exponential.
- Failed attempts are preserved for inspection.
- Every attempted sync writes an entry into `sync_inventory_log`.

## Notes

- This module assumes your `sync_product_map` table is populated.
- Quantity updates use `inventoryAdjustQuantities` against each store location id.
- If location ids are missing, the worker will fail jobs and retry automatically.
