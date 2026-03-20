// Game/dataset identifiers
export const GAMES = {
  EXAMPLE: "example"
} as const;

// Source identifiers — one per external data provider
export const SOURCES = {
  SOURCE_A: "source-a",
  SOURCE_B: "source-b"
} as const;

export type Game = (typeof GAMES)[keyof typeof GAMES];
export type Source = (typeof SOURCES)[keyof typeof SOURCES];
export type FetchStatus = "ok" | "partial";

// Cron schedule for the daily data fetch run (17:00 UTC)
export const CRON_DAILY_RUN = "0 17 * * *";

// Service base URLs — hardcoded, not environment-specific
export const BASE_URLS = {
  SOURCE_A: "https://api.example.com/source-a",
  SOURCE_B: "https://api.example.com/source-b"
} as const;

// Concurrency limits per service
export const CONCURRENCY = {
  SOURCE_A: 10,
  SOURCE_B: 5
} as const;
