import { InMemoryKeyValueStore } from "../../storage/memory-store";
import { ProfileManager } from "./profile-manager";

const validInput = {
  id: "survival",
  displayName: "Survival",
  versionId: "1.21.4",
  memoryMb: 2048,
  performancePreset: "balanced",
};

describe("ProfileManager", () => {
  it("creates, reads and lists profiles", async () => {
    const manager = new ProfileManager(new InMemoryKeyValueStore());

    const created = await manager.create(validInput);
    expect(created.ok).toBe(true);

    const found = await manager.get("survival");
    expect(found?.displayName).toBe("Survival");
    expect(await manager.list()).toHaveLength(1);
  });

  it("rejects creating a duplicate id", async () => {
    const manager = new ProfileManager(new InMemoryKeyValueStore());
    await manager.create(validInput);

    const duplicate = await manager.create(validInput);
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok && "field" in duplicate.error[0]) {
      expect(duplicate.error[0].field).toBe("id");
    }
  });

  it("rejects invalid profiles without side effects", async () => {
    const manager = new ProfileManager(new InMemoryKeyValueStore());
    const created = await manager.create({ ...validInput, memoryMb: -1 });

    expect(created.ok).toBe(false);
    expect(await manager.list()).toHaveLength(0);
  });

  it("updates a profile and revalidates the merged result", async () => {
    const manager = new ProfileManager(new InMemoryKeyValueStore());
    await manager.create(validInput);

    const updated = await manager.update("survival", { memoryMb: 4096, displayName: "SMP" });
    expect(updated.ok).toBe(true);
    if (updated.ok) {
      expect(updated.value.memoryMb).toBe(4096);
      expect(updated.value.displayName).toBe("SMP");
      expect(updated.value.versionId).toBe("1.21.4");
    }

    const badUpdate = await manager.update("survival", { memoryMb: 999999 });
    expect(badUpdate.ok).toBe(false);
    // Failed updates must not mutate stored state.
    expect((await manager.get("survival"))?.memoryMb).toBe(4096);
  });

  it("reports unknown ids on update", async () => {
    const manager = new ProfileManager(new InMemoryKeyValueStore());
    const result = await manager.update("ghost", { displayName: "x" });

    expect(result.ok).toBe(false);
    if (!result.ok && "field" in result.error[0]) {
      expect(result.error[0]).toEqual({ field: "id", message: 'profile "ghost" not found' });
    }
  });

  it("deletes profiles idempotently", async () => {
    const manager = new ProfileManager(new InMemoryKeyValueStore());
    await manager.create(validInput);

    await manager.remove("survival");
    await manager.remove("survival");
    expect(await manager.list()).toHaveLength(0);
  });

  it("persists through the injected store (two managers, one store)", async () => {
    const store = new InMemoryKeyValueStore();
    const first = new ProfileManager(store);
    await first.create(validInput);

    const second = new ProfileManager(store);
    expect(await second.get("survival")).toBeDefined();
    expect(await second.list()).toHaveLength(1);
  });

  it("supports valid ids that collide with Object prototype property names", async () => {
    const manager = new ProfileManager(new InMemoryKeyValueStore());

    for (const id of ["constructor", "toString"]) {
      const result = await manager.create({ ...validInput, id });
      expect(result.ok).toBe(true);
      expect(await manager.get(id)).toMatchObject({ id });
    }

    expect((await manager.list()).map((profile) => profile.id)).toEqual([
      "constructor",
      "toString",
    ]);
  });
});
