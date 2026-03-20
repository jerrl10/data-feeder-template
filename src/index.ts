import express from "express";
import cron from "node-cron";
import config from "@config";
import { CRON_DAILY_RUN } from "@constants";
import * as exampleJob from "@jobs/example";
import { today } from "@lib/date";
import { createLogger } from "@lib/logger";

const app = express();
const logger = createLogger("server");

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

async function runAllJobs(date: string): Promise<void> {
  if (config.EXAMPLE_ENABLED) await exampleJob.run(date);
}

app.post("/run", async (_req, res) => {
  const date = today();
  res.json({ status: "ok", date });
  await runAllJobs(date);
});

async function runScheduled() {
  const date = today();
  logger.info(`cron: starting daily run for ${date}`);
  try {
    await runAllJobs(date);
    logger.info(`cron: daily run complete for ${date}`);
  } catch (err) {
    logger.error(`cron: daily run failed for ${date}`, err);
  }
}

app.listen(config.PORT, () => {
  logger.info(`feeder listening on port ${config.PORT}`);

  if (config.IS_PRIMARY) {
    cron.schedule(CRON_DAILY_RUN, runScheduled, { timezone: "UTC" });
    logger.info(`cron: scheduled daily run at 17:00 UTC`);
  }
});
