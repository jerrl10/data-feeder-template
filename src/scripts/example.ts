/**
 * CLI entry point for the example game/domain.
 *
 * Usage:
 *   npx ts-node -r tsconfig-paths/register src/scripts/example.ts
 *   npx ts-node -r tsconfig-paths/register src/scripts/example.ts --source source-a
 *   npx ts-node -r tsconfig-paths/register src/scripts/example.ts --date 2024-01-15 --force
 *
 * Add a package.json script for convenience:
 *   "fetch:example": "ts-node -r tsconfig-paths/register src/scripts/example.ts"
 */

import "dotenv/config";
import * as exampleJob from "@jobs/example";
import { today } from "@lib/date";
import * as sourceA from "@services/example/source-a";

// Map CLI source names → service run functions
const SOURCES: Record<string, (date: string, force: boolean) => Promise<void>> = {
  "source-a": (date, force) => sourceA.run(date, force)
  // Add more sources here as you add services
};

function parseArgs() {
  const args = process.argv.slice(2);
  const get = (flag: string) => {
    const i = args.indexOf(flag);
    return i !== -1 ? args[i + 1] : undefined;
  };
  const force = args.includes("--force");
  return { source: get("--source"), date: get("--date") ?? today(), force };
}

async function main() {
  const { source, date, force } = parseArgs();

  if (force) console.log("force mode: ignoring cached files");

  if (source) {
    const fn = SOURCES[source];
    if (!fn) {
      console.error(`unknown source: ${source}. valid: ${Object.keys(SOURCES).join(", ")}`);
      process.exit(1);
    }
    console.log(`fetching example/${source} for ${date}`);
    await fn(date, force);
    return;
  }

  console.log(`running example job for ${date}`);
  await exampleJob.run(date, force);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
