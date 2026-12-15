/**
 * Read-only data store backed by JSON fixtures in /data.
 *
 * Stands in for the upstream billing system. Each call simulates network
 * latency so loading states are visible. Set SIMULATED_LATENCY_MS=0 to disable.
 */
import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { accountFixtureSchema, metaSchema, type AccountFixture, type Meta } from "./fixtureSchema";

const DATA_DIR = path.join(process.cwd(), "data");
const ACCOUNTS_DIR = path.join(DATA_DIR, "accounts");

const latencyMs = Number(process.env.SIMULATED_LATENCY_MS ?? 250);

async function simulateLatency() {
  if (latencyMs <= 0) return;
  const jitter = Math.random() * latencyMs;
  await new Promise((resolve) => setTimeout(resolve, latencyMs / 2 + jitter));
}

let cache: Map<string, AccountFixture> | null = null;

async function loadAll(): Promise<Map<string, AccountFixture>> {
  // Re-read in dev so regenerated fixtures show up without a restart.
  if (cache && process.env.NODE_ENV === "production") return cache;

  const files = (await readdir(ACCOUNTS_DIR)).filter((f) => f.endsWith(".json"));
  const map = new Map<string, AccountFixture>();
  for (const file of files) {
    const raw = JSON.parse(await readFile(path.join(ACCOUNTS_DIR, file), "utf8"));
    const parsed = accountFixtureSchema.safeParse(raw);
    if (!parsed.success) {
      throw new Error(`Invalid fixture ${file}: ${parsed.error.message}`);
    }
    map.set(parsed.data.account.account_id, parsed.data);
  }
  cache = map;
  return map;
}

export async function getMeta(): Promise<Meta> {
  const raw = JSON.parse(await readFile(path.join(DATA_DIR, "meta.json"), "utf8"));
  return metaSchema.parse(raw);
}

export async function listFixtures(): Promise<AccountFixture[]> {
  await simulateLatency();
  return [...(await loadAll()).values()];
}

export async function getFixture(accountId: string): Promise<AccountFixture | null> {
  await simulateLatency();
  return (await loadAll()).get(accountId) ?? null;
}
