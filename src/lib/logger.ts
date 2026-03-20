type Level = "info" | "warn" | "error";

function log(level: Level, scope: string, message: string, meta?: unknown): void {
  const now = new Date();
  const ts = now.toISOString().replace("T", " ").substring(0, 19);
  const line = `[${ts}] [${level.toUpperCase()}] [${scope}] ${message}`;
  if (meta !== undefined) {
    console[level === "info" ? "log" : level](line, meta);
  } else {
    console[level === "info" ? "log" : level](line);
  }
}

export function createLogger(scope: string) {
  return {
    info: (message: string, meta?: unknown) => log("info", scope, message, meta),
    warn: (message: string, meta?: unknown) => log("warn", scope, message, meta),
    error: (message: string, meta?: unknown) => log("error", scope, message, meta)
  };
}
