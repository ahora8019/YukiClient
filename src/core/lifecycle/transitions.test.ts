import {
  canTransitionCore,
  canTransitionModule,
  type CoreState,
  type ModuleState,
} from "./transitions";

describe("core lifecycle transitions", () => {
  it("allows the happy path created -> initializing -> ready -> stopping -> stopped", () => {
    expect(canTransitionCore("created", "initializing")).toBe(true);
    expect(canTransitionCore("initializing", "ready")).toBe(true);
    expect(canTransitionCore("ready", "stopping")).toBe(true);
    expect(canTransitionCore("stopping", "stopped")).toBe(true);
  });

  it("allows failing from active states but never recovering", () => {
    expect(canTransitionCore("created", "failed")).toBe(true);
    expect(canTransitionCore("initializing", "failed")).toBe(true);
    expect(canTransitionCore("ready", "failed")).toBe(true);
    expect(canTransitionCore("failed", "ready")).toBe(false);
    expect(canTransitionCore("failed", "initializing")).toBe(false);
  });

  it("rejects invalid or skipping transitions", () => {
    expect(canTransitionCore("created", "ready")).toBe(false);
    expect(canTransitionCore("created", "stopped")).toBe(false);
    expect(canTransitionCore("stopped", "ready")).toBe(false);
    expect(canTransitionCore("stopped", "stopping")).toBe(false);
    expect(canTransitionCore("ready", "initializing")).toBe(false);
    expect(canTransitionCore("ready", "ready")).toBe(false);
  });

  it("covers every declared core state with a transition table entry", () => {
    const states: CoreState[] = ["created", "initializing", "ready", "stopping", "stopped", "failed"];
    for (const state of states) {
      expect(() => canTransitionCore(state, "failed")).not.toThrow();
    }
  });
});

describe("module lifecycle transitions", () => {
  it("allows registered -> initializing -> ready -> stopped", () => {
    expect(canTransitionModule("registered", "initializing")).toBe(true);
    expect(canTransitionModule("initializing", "ready")).toBe(true);
    expect(canTransitionModule("ready", "stopped")).toBe(true);
    expect(canTransitionModule("registered", "stopped")).toBe(true);
  });

  it("allows failure only before a clean stop", () => {
    expect(canTransitionModule("initializing", "failed")).toBe(true);
    expect(canTransitionModule("ready", "failed")).toBe(true);
    expect(canTransitionModule("stopped", "failed")).toBe(false);
    expect(canTransitionModule("failed", "ready")).toBe(false);
    expect(canTransitionModule("failed", "stopped")).toBe(false);
  });

  it("rejects restarting a stopped module", () => {
    const stopped: ModuleState = "stopped";
    expect(canTransitionModule(stopped, "initializing")).toBe(false);
  });
});
