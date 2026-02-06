import { getRequest } from "@tanstack/react-start/server";
import { createDbClient, type Db } from "./createDbClient";

type DbEntry = {
  db: Db;
  close: () => Promise<void>;
};

const dbByRequest = new WeakMap<Request, DbEntry>();

function getKey(request?: Request): Request {
  const req = request ?? getRequest();
  if (!req) {
    throw new Error("No active Request found for db access");
  }
  return req;
}

export function getRequestDb(request?: Request): Db {
  const req = getKey(request);
  const existing = dbByRequest.get(req);
  if (existing) return existing.db;

  const entry = createDbClient();
  dbByRequest.set(req, entry);
  return entry.db;
}

export async function closeRequestDb(request?: Request) {
  const req = getKey(request);
  const existing = dbByRequest.get(req);
  if (!existing) return;
  dbByRequest.delete(req);
  await existing.close();
}

/**
 * Request-scoped Drizzle instance.
 *
 * Accessing this outside a request handler will throw.
 */
export const db = new Proxy({} as Db, {
  get(_target, prop) {
    const inst = getRequestDb();
    const value = (inst as any)[prop];
    return typeof value === "function" ? value.bind(inst) : value;
  },
  set(_target, prop, value) {
    const inst = getRequestDb();
    (inst as any)[prop] = value;
    return true;
  },
  has(_target, prop) {
    const inst = getRequestDb();
    return prop in (inst as any);
  },
  ownKeys() {
    const inst = getRequestDb();
    return Reflect.ownKeys(inst as any);
  },
  getOwnPropertyDescriptor(_target, prop) {
    const inst = getRequestDb();
    return Reflect.getOwnPropertyDescriptor(inst as any, prop);
  },
  getPrototypeOf() {
    const inst = getRequestDb();
    return Reflect.getPrototypeOf(inst as any);
  },
});
