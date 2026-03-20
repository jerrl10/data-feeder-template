import { GAMES, SOURCES } from "@constants";
import { createLogger } from "@lib/logger";
import { slack } from "@lib/slack";
import * as sourceA from "@services/example/source-a";

// Add more service imports here as you add sources:
// import * as sourceB from "@services/example/source-b";

const APP_NAME = "feeder"; // change to your app name
const GAME = GAMES.EXAMPLE;
const logger = createLogger(`job:${GAME}`);

type Result = { source: string; ok: true } | { source: string; ok: false; error: string };

async function runService(source: string, fn: () => Promise<void>): Promise<Result> {
  logger.info(`${source}: starting`);
  await slack.info(`[${APP_NAME}/${GAME}] ${source} started`);
  try {
    await fn();
    logger.info(`${source}: done`);
    await slack.info(`[${APP_NAME}/${GAME}] ${source} done`);
    return { source, ok: true };
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    logger.error(`${source} failed: ${error}`, err instanceof Error ? err.stack : err);
    await slack.error(`[${APP_NAME}/${GAME}] ${source} failed`, { error });
    return { source, ok: false, error };
  }
}

export async function run(date: string, force = false): Promise<void> {
  logger.info(`starting job for ${date}${force ? " (force)" : ""}`);
  await slack.info(`[${APP_NAME}/${GAME}] job started`);
  const results: Result[] = [];

  // Run sources sequentially or in parallel as needed.
  // Sequential example (source-b depends on source-a output):
  //   const aResult = await runService(SOURCES.SOURCE_A, () => sourceA.run(date, force));
  //   results.push(aResult);
  //   if (aResult.ok) results.push(await runService(SOURCES.SOURCE_B, () => sourceB.run(date, force)));

  // Independent sources — just push them all:
  results.push(await runService(SOURCES.SOURCE_A, () => sourceA.run(date, force)));

  const failed = results.filter((r) => !r.ok);
  const succeeded = results.filter((r) => r.ok);

  logger.info(`job done for ${date} — ${succeeded.length}/${results.length} sources succeeded`);

  if (failed.length > 0) {
    logger.warn(`failed sources: ${failed.map((r) => r.source).join(", ")}`);
    await slack.warn(`[${APP_NAME}/${GAME}] job done with failures`, {
      succeeded: succeeded.map((r) => r.source),
      failed: failed.map((r) => ({ source: r.source, error: (r as Extract<Result, { ok: false }>).error }))
    });
  } else {
    await slack.info(`[${APP_NAME}/${GAME}] job complete`);
  }
}
