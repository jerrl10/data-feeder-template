function formatDuration(ms: number): string {
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return rem > 0 ? `${m}m${rem}s` : `${m}m`;
}

export interface Progress {
  tick(label: string): void;
  done(): void;
}

export function createProgress(log: (msg: string) => void, total: number, scope: string): Progress {
  let current = 0;
  const startedAt = Date.now();

  return {
    tick(label: string) {
      current++;
      const pct = Math.round((current / total) * 100);
      log(`[${current}/${total}] ${label}  (${pct}%)`);
    },
    done() {
      const elapsed = Date.now() - startedAt;
      log(`${scope} done — ${current}/${total} in ${formatDuration(elapsed)}`);
    }
  };
}
