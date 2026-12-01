import type { KeyValueStore } from "../contracts/storage";
import { cloneJson, isJsonValue, type JsonValue } from "../shared/types";

/**
 * In-memory `KeyValueStore` used in tests and as the default store until a
 * persistent implementation (AsyncStorage / native file storage) lands.
 * Values are deep-copied on write and read so callers cannot mutate the store.
 */
export class InMemoryKeyValueStore implements KeyValueStore {
  private readonly data = new Map<string, JsonValue>();

  async get(key: string): Promise<JsonValue | undefined> {
    const value = this.data.get(key);
    return value === undefined ? undefined : cloneJson(value);
  }

  async set(key: string, value: JsonValue): Promise<void> {
    if (!isJsonValue(value)) {
      throw new TypeError("InMemoryKeyValueStore only accepts JSON values");
    }
    this.data.set(key, cloneJson(value));
  }

  async delete(key: string): Promise<void> {
    this.data.delete(key);
  }

  async keys(prefix?: string): Promise<readonly string[]> {
    const all = [...this.data.keys()];
    return prefix === undefined ? all : all.filter((key) => key.startsWith(prefix));
  }
}
