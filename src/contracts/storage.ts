import type { JsonValue } from "../shared/types";

/**
 * Domain contracts: key-value storage.
 *
 * Implementations: `InMemoryKeyValueStore` (v0.3, tests + default) and a
 * future persistent store (AsyncStorage / native file storage) behind the
 * same interface via dependency injection.
 */
export interface KeyValueStore {
  get(key: string): Promise<JsonValue | undefined>;
  set(key: string, value: JsonValue): Promise<void>;
  delete(key: string): Promise<void>;
  /** Returns keys, optionally filtered by prefix. */
  keys(prefix?: string): Promise<readonly string[]>;
}
