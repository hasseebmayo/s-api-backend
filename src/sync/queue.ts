import { Queue } from "bullmq";
import { QUEUES, SYNC_QUEUE_PREFIX } from "~/sync/constants";
import { syncRedisConnection } from "~/sync/redis";
import type {
  InitialSyncJobData,
  OrderFulfilledSyncJobData,
} from "~/sync/types";

const DEFAULT_JOB_OPTIONS = {
  attempts: 8,
  backoff: {
    type: "exponential" as const,
    delay: 1_000,
  },
  removeOnComplete: {
    count: 1_000,
  },
  removeOnFail: {
    count: 5_000,
  },
};

export const initialSyncQueue = new Queue<InitialSyncJobData>(
  QUEUES.initialSync,
  {
    connection: syncRedisConnection,
    prefix: SYNC_QUEUE_PREFIX,
    defaultJobOptions: DEFAULT_JOB_OPTIONS,
  },
);

export const orderFulfilledSyncQueue = new Queue<OrderFulfilledSyncJobData>(
  QUEUES.orderFulfilled,
  {
    connection: syncRedisConnection,
    prefix: SYNC_QUEUE_PREFIX,
    defaultJobOptions: DEFAULT_JOB_OPTIONS,
  },
);
