export const SYNC_QUEUE_PREFIX = "inventory-sync";

export const QUEUES = {
  initialSync: "sync-initial-products",
  orderFulfilled: "sync-order-fulfilled",
} as const;

export const JOB_STATUS = {
  pending: "PENDING",
  processing: "PROCESSING",
  success: "SUCCESS",
  failed: "FAILED",
  skipped: "SKIPPED",
} as const;
