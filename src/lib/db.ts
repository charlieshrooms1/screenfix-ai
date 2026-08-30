import { promises as fs } from "fs";
import path from "path";
import { DATA_DIR, STORE_PATH, UPLOAD_DIR } from "./config";
import type { CaseRecord, StoreShape, UserRecord } from "./types";

const emptyStore = (): StoreShape => ({ users: [], cases: [], events: [] });

let cache: StoreShape | null = null;
let queue: Promise<unknown> = Promise.resolve();

async function ensureDirs() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
}

async function readStore(): Promise<StoreShape> {
  await ensureDirs();
  if (cache) return cache;
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    cache = JSON.parse(raw) as StoreShape;
    cache.users ||= [];
    cache.cases ||= [];
    cache.events ||= [];
    return cache;
  } catch {
    cache = emptyStore();
    await fs.writeFile(STORE_PATH, JSON.stringify(cache, null, 2));
    return cache;
  }
}

async function writeStore(next: StoreShape) {
  await ensureDirs();
  cache = next;
  const tmp = STORE_PATH + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(next, null, 2));
  await fs.rename(tmp, STORE_PATH);
}

export function mutate<T>(fn: (store: StoreShape) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const store = await readStore();
    const result = await fn(store);
    await writeStore(store);
    return result;
  });
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function query<T>(fn: (store: StoreShape) => T | Promise<T>): Promise<T> {
  return mutate(async (store) => fn(store));
}

export async function getUserByEmail(email: string) {
  const store = await query((s) => s);
  return store.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
}

export async function getUserById(id: string) {
  const store = await query((s) => s);
  return store.users.find((u) => u.id === id) || null;
}

export async function upsertUser(user: UserRecord) {
  return mutate((store) => {
    const i = store.users.findIndex((u) => u.id === user.id);
    if (i >= 0) store.users[i] = user;
    else store.users.push(user);
    return user;
  });
}

export async function getCase(id: string) {
  const store = await query((s) => s);
  return store.cases.find((c) => c.id === id) || null;
}

export async function listCasesForUser(userId: string) {
  const store = await query((s) => s);
  return store.cases
    .filter((c) => c.userId === userId && c.status !== "expired")
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export async function upsertCase(record: CaseRecord) {
  return mutate((store) => {
    const i = store.cases.findIndex((c) => c.id === record.id);
    if (i >= 0) store.cases[i] = record;
    else store.cases.push(record);
    return record;
  });
}

export async function logEvent(type: string, payload: Record<string, unknown>) {
  return mutate((store) => {
    store.events.push({
      id: crypto.randomUUID(),
      type,
      at: new Date().toISOString(),
      payload,
    });
    if (store.events.length > 500) store.events.splice(0, store.events.length - 500);
  });
}

export function caseDir(caseId: string) {
  return path.join(UPLOAD_DIR, caseId);
}

export async function expireUnsaved() {
  const now = Date.now();
  const expired: string[] = [];
  await mutate(async (store) => {
    for (const c of store.cases) {
      if (c.saved) continue;
      if (!c.expiresAt) continue;
      if (new Date(c.expiresAt).getTime() > now) continue;
      if (c.status === "expired") continue;
      c.status = "expired";
      expired.push(c.id);
      try {
        await fs.rm(caseDir(c.id), { recursive: true, force: true });
      } catch {
        /* ignore */
      }
    }
  });
  return expired;
}
