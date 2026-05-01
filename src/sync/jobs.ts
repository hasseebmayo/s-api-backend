import type { JobsOptions } from "bullmq";
import { initialSyncQueue, orderFulfilledSyncQueue } from "~/sync/queue";
import type {
  InitialSyncJobData,
  OrderFulfilledSyncJobData,
} from "~/sync/types";

export async function enqueueInitialSync(
  data: InitialSyncJobData,
  options?: JobsOptions,
) {
  return initialSyncQueue.add("run", data, {
    ...options,
    jobId: options?.jobId ?? `initial-sync:${Date.now()}`,
  });
}

export async function enqueueOrderFulfilledSync(
  data: OrderFulfilledSyncJobData,
  options?: JobsOptions,
) {
  return orderFulfilledSyncQueue.add("run", data, {
    ...options,
    jobId:
      options?.jobId ??
      `order:${data.sourceStoreDomain}:${data.sourceOrderId}:${data.fulfilledAt ?? "na"}`,
  });
}
