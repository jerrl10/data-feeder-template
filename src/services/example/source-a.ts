import { BASE_URLS, CONCURRENCY, GAMES, SOURCES } from "@constants";
import { writeJson } from "@lib/file";
import { createLogger } from "@lib/logger";
import { isComplete, writeManifest } from "@lib/manifest";
import { createProgress } from "@lib/progress";
import { RateLimiter } from "@lib/rate-limiter";
import { HttpError, retry } from "@lib/retry";

const BASE_URL = BASE_URLS.SOURCE_A;
const GAME = GAMES.EXAMPLE;
const SOURCE = SOURCES.SOURCE_A;
const limiter = new RateLimiter(CONCURRENCY.SOURCE_A);
const logger = createLogger(`${GAME}:${SOURCE}`);

// ---------------------------------------------------------------------------
// API response types — replace with your actual shapes
// ---------------------------------------------------------------------------

interface Item {
  id: string;
  name: string;
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// HTTP helper — retries on network errors and 5xx, surfaces HttpError for 4xx
// ---------------------------------------------------------------------------

async function get<T>(url: string): Promise<T> {
  return retry(
    async () => {
      const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
      if (!res.ok) throw new HttpError(res.status, `HTTP ${res.status} ${res.statusText}`);
      return res.json() as Promise<T>;
    },
    { attempts: 3, baseDelay: 1000, factor: 2 }
  );
}

// ---------------------------------------------------------------------------
// Main export — called by the job
// ---------------------------------------------------------------------------

export async function run(date: string, force = false): Promise<void> {
  if (!force && (await isComplete(date, GAME, SOURCE))) {
    logger.info(`already complete for ${date}, skipping`);
    return;
  }

  const startedAt = Date.now();
  const errors: Array<{ id: string; error: string }> = [];
  const stats = { items: 0, errors: 0 };

  logger.info(`starting fetch for ${date}`);

  // 1. Fetch index / list of items
  const items = await get<Item[]>(`${BASE_URL}/items`);
  const progress = createProgress(logger.info, items.length, SOURCE);

  // 2. Fetch each item in parallel (rate-limited)
  await Promise.allSettled(
    items.map((item) =>
      limiter.run(async () => {
        try {
          const detail = await get<Item>(`${BASE_URL}/items/${item.id}`);
          await writeJson(`downloads/${date}/${GAME}/${SOURCE}/items/${item.id}.json`, {
            fetched_at: new Date().toISOString(),
            data: detail
          });
          stats.items++;
          progress.tick(item.id);
        } catch (err: unknown) {
          const message = err instanceof Error ? err.message : String(err);
          if (err instanceof HttpError && err.status === 404) {
            logger.warn(`item ${item.id} not found (404), skipping`);
          } else {
            logger.error(`item ${item.id} failed: ${message}`);
          }
          errors.push({ id: item.id, error: message });
          stats.errors++;
        }
      })
    )
  );

  progress.done();

  await writeManifest(date, GAME, SOURCE, {
    fetched_at: new Date().toISOString(),
    duration_seconds: Math.round((Date.now() - startedAt) / 1000),
    stats,
    errors,
    complete: errors.length === 0
  });

  logger.info(`done — items: ${stats.items}, errors: ${stats.errors}`);
}
