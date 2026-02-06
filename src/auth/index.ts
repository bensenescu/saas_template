import { getRequest } from "@tanstack/react-start/server";
import { createAuth, type Auth } from "./config";
import { getRequestDb } from "@/db";

const authByRequest = new WeakMap<Request, Auth>();

function getKey(request?: Request): Request {
  const req = request ?? getRequest();
  if (!req) {
    throw new Error("No active Request found for auth access");
  }
  return req;
}

export function getRequestAuth(request?: Request): Auth {
  const req = getKey(request);
  const existing = authByRequest.get(req);
  if (existing) return existing;

  const db = getRequestDb(req);
  const inst = createAuth(db);
  authByRequest.set(req, inst);
  return inst;
}

/**
 * Request-scoped Better Auth instance.
 *
 * Accessing this outside a request handler will throw.
 */
export const auth = new Proxy({} as Auth, {
  get(_target, prop) {
    const inst = getRequestAuth();
    const value = (inst as any)[prop];
    return typeof value === "function" ? value.bind(inst) : value;
  },
  set(_target, prop, value) {
    const inst = getRequestAuth();
    (inst as any)[prop] = value;
    return true;
  },
  has(_target, prop) {
    const inst = getRequestAuth();
    return prop in (inst as any);
  },
  ownKeys() {
    const inst = getRequestAuth();
    return Reflect.ownKeys(inst as any);
  },
  getOwnPropertyDescriptor(_target, prop) {
    const inst = getRequestAuth();
    return Reflect.getOwnPropertyDescriptor(inst as any, prop);
  },
  getPrototypeOf() {
    const inst = getRequestAuth();
    return Reflect.getPrototypeOf(inst as any);
  },
});

export { createAuth };
export type { Auth };
