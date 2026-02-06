// Centralized drizzle exports.
//
// Using a single import path helps avoid type identity issues in TypeScript
// when multiple drizzle-orm copies exist in the dependency graph.

export { and, eq, relations } from "drizzle-orm";
export { drizzle } from "drizzle-orm/postgres-js";
export type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
