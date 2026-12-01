import { EventBus } from "./event-bus";

interface TestEventMap {
  "test:value": { value: number };
  "test:empty": undefined;
}

describe("EventBus", () => {
  it("delivers payloads to every subscriber in registration order", () => {
    const bus = new EventBus<TestEventMap>();
    const calls: string[] = [];
    bus.on("test:value", (p) => calls.push(`a:${p.value}`));
    bus.on("test:value", (p) => calls.push(`b:${p.value}`));

    bus.emit("test:value", { value: 1 });

    expect(calls).toEqual(["a:1", "b:1"]);
  });

  it("supports unsubscribing and keeps unsubscribe idempotent", () => {
    const bus = new EventBus<TestEventMap>();
    const calls: number[] = [];
    const off = bus.on("test:value", (p) => calls.push(p.value));

    bus.emit("test:value", { value: 1 });
    off();
    off();
    bus.emit("test:value", { value: 2 });

    expect(calls).toEqual([1]);
  });

  it("emits to zero listeners without throwing", () => {
    const bus = new EventBus<TestEventMap>();
    expect(() => bus.emit("test:empty", undefined)).not.toThrow();
  });

  it("isolates throwing handlers and reports them", () => {
    const reported: Array<{ error: unknown; type: string }> = [];
    const bus = new EventBus<TestEventMap>((error, type) => {
      reported.push({ error, type: String(type) });
    });
    const calls: number[] = [];
    bus.on("test:value", () => {
      throw new Error("handler boom");
    });
    bus.on("test:value", (p) => calls.push(p.value));

    bus.emit("test:value", { value: 5 });

    expect(calls).toEqual([5]);
    expect(reported).toHaveLength(1);
    expect(reported[0]?.type).toBe("test:value");
    expect((reported[0]?.error as Error).message).toBe("handler boom");
  });

  it("does not skip remaining listeners when one unsubscribes during emit", () => {
    const bus = new EventBus<TestEventMap>();
    const calls: string[] = [];
    const offAlpha = bus.on("test:value", () => calls.push("alpha"));
    bus.on("test:value", () => {
      calls.push("beta");
      offAlpha();
    });

    // Both listeners were subscribed when this emit started, so both run.
    bus.emit("test:value", { value: 1 });
    expect(calls).toEqual(["alpha", "beta"]);

    // "alpha" was unsubscribed mid-emit, so only "beta" remains.
    bus.emit("test:value", { value: 2 });
    expect(calls).toEqual(["alpha", "beta", "beta"]);
  });
});
