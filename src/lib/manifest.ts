import path from "path";
import { readJson, writeJson } from "@lib/file";

export interface ManifestError {
  id: string;
  error: string;
}

export interface ManifestStats {
  [key: string]: number;
}

export interface Manifest {
  source: string;
  date: string;
  fetched_at: string;
  duration_seconds: number;
  stats: ManifestStats;
  errors: ManifestError[];
  complete: boolean;
}

function manifestPath(date: string, game: string, source: string): string {
  return path.join("downloads", date, game, source, "manifest.json");
}

export async function readManifest(
  date: string,
  game: string,
  source: string
): Promise<Manifest | null> {
  return readJson<Manifest>(manifestPath(date, game, source));
}

export async function writeManifest(
  date: string,
  game: string,
  source: string,
  data: Omit<Manifest, "source" | "date">
): Promise<void> {
  const manifest: Manifest = { source, date, ...data };
  await writeJson(manifestPath(date, game, source), manifest);
}

export async function isComplete(date: string, game: string, source: string): Promise<boolean> {
  const manifest = await readManifest(date, game, source);
  return manifest?.complete === true;
}
