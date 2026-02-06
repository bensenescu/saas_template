/**
 * Wraps a factory function in a Proxy to defer initialization until first access.
 *
 * This prevents async operations (like creating TanStack DB collections) from
 * running in Cloudflare Workers' global scope.
 */
export function lazyInitForWorkers<T extends object>(factory: () => T): T {
  let instance: T | null = null;

  function getInstance() {
    if (!instance) {
      instance = factory();
    }
    return instance;
  }

  return new Proxy({} as T, {
    get(_, prop) {
      const inst = getInstance();
      const value = inst[prop as keyof T];
      return typeof value === "function" ? value.bind(inst) : value;
    },
    set(_, prop, value) {
      const inst = getInstance();
      (inst as any)[prop] = value;
      return true;
    },
    has(_, prop) {
      const inst = getInstance();
      return prop in inst;
    },
    ownKeys(_) {
      const inst = getInstance();
      return Reflect.ownKeys(inst);
    },
    getOwnPropertyDescriptor(_, prop) {
      const inst = getInstance();
      return Reflect.getOwnPropertyDescriptor(inst, prop);
    },
    getPrototypeOf(_) {
      const inst = getInstance();
      return Reflect.getPrototypeOf(inst);
    },
  });
}
