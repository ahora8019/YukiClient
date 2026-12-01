import { InMemoryKeyValueStore } from "./memory-store";

describe("InMemoryKeyValueStore", () => {
  it("stores, reads and overwrites JSON values", async () => {
    const store = new InMemoryKeyValueStore();
    await store.set("a", { n: 1 });
    expect(await store.get("a")).toEqual({ n: 1 });
    await store.set("a", { n: 2 });
    expect(await store.get("a")).toEqual({ n: 2 });
  });

  it("returns undefined for missing keys and after delete", async () => {
    const store = new InMemoryKeyValueStore();
    expect(await store.get("missing")).toBeUndefined();
    await store.set("k", [1, 2]);
    await store.delete("k");
    expect(await store.get("k")).toBeUndefined();
  });

  it("deleting a missing key is a no-op", async () => {
    const store = new InMemoryKeyValueStore();
    await expect(store.delete("nope")).resolves.toBeUndefined();
  });

  it("lists keys with optional prefix filter", async () => {
    const store = new InMemoryKeyValueStore();
    await store.set("profiles:one", 1);
    await store.set("profiles:two", 2);
    await store.set("settings", 3);

    expect([...(await store.keys())].sort()).toEqual(["profiles:one", "profiles:two", "settings"]);
    expect([...(await store.keys("profiles:"))].sort()).toEqual(["profiles:one", "profiles:two"]);
  });

  it("isolates stored objects from caller mutations (deep copy on write and read)", async () => {
    const store = new InMemoryKeyValueStore();
    const input = { nested: { list: [1, 2] } };
    await store.set("k", input);
    input.nested.list.push(3);

    const output = await store.get("k");
    expect(output).toEqual({ nested: { list: [1, 2] } });

    const mutable = output as { nested: { list: number[] } };
    mutable.nested.list.push(4);
    expect(await store.get("k")).toEqual({ nested: { list: [1, 2] } });
  });
});
