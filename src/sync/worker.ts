import { Worker } from "bullmq";
import env from "~/env";
import logger from "~/lib/logger";
import { QUEUES, SYNC_QUEUE_PREFIX } from "~/sync/constants";
import {
  processInitialSyncJob,
  processOrderFulfilledJob,
} from "~/sync/processor";
import { syncRedisConnection } from "~/sync/redis";

const workerOptions = {
  connection: syncRedisConnection,
  prefix: SYNC_QUEUE_PREFIX,
  concurrency: env.SYNC_WORKER_CONCURRENCY,
};

const initialSyncWorker = new Worker(
  QUEUES.initialSync,
  processInitialSyncJob,
  workerOptions,
);

const orderFulfilledWorker = new Worker(
  QUEUES.orderFulfilled,
  processOrderFulfilledJob,
  workerOptions,
);

function attachWorkerLogs(worker: Worker, workerName: string) {
  worker.on("ready", () => {
    logger.info(`${workerName} is ready`);
  });

  worker.on("completed", (job) => {
    logger.info(`${workerName} completed job ${job.id}`);
  });

  worker.on("failed", (job, error) => {
    logger.error(`${workerName} failed job ${job?.id}: ${error.message}`);
  });

  worker.on("error", (error) => {
    logger.error(`${workerName} worker error: ${error.message}`);
  });
}

attachWorkerLogs(initialSyncWorker, "InitialSyncWorker");
attachWorkerLogs(orderFulfilledWorker, "OrderFulfilledWorker");

async function shutdown() {
  await Promise.all([
    initialSyncWorker.close(),
    orderFulfilledWorker.close(),
    syncRedisConnection.quit(),
  ]);
}

process.on("SIGINT", () => {
  void shutdown().finally(() => process.exit(0));
});

process.on("SIGTERM", () => {
  void shutdown().finally(() => process.exit(0));
});
