export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export interface RetryOptions {
  /** Total number of attempts (default: 3) */
  attempts?: number;
  /** Base delay in ms before the first retry (default: 1000) */
  baseDelay?: number;
  /** Exponential backoff multiplier (default: 2) */
  factor?: number;
  /** Return false to stop retrying immediately (e.g. on 404) */
  shouldRetry?: (err: unknown) => boolean;
}

/** Default: retry on network errors, 429, and 5xx. Skip all other 4xx. */
export function defaultShouldRetry(err: unknown): boolean {
  if (err instanceof HttpError) {
    return err.status === 429 || err.status >= 500;
  }
  return true; // network / timeout error
}

/**
 * Retry `fn` up to `attempts` times with exponential backoff + ±25% jitter.
 */
export async function retry<T>(fn: () => Promise<T>, opts: RetryOptions = {}): Promise<T> {
  const { attempts = 3, baseDelay = 1000, factor = 2, shouldRetry = defaultShouldRetry } = opts;

  let lastErr: unknown;

  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (attempt === attempts || !shouldRetry(err)) throw err;
      const base = baseDelay * Math.pow(factor, attempt - 1);
      const delay = base * (0.75 + Math.random() * 0.5); // ±25% jitter
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw lastErr;
}
