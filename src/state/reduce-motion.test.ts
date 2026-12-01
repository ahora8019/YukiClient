import {
  resolveReduceMotion,
  settingFromSwitch,
  type ReduceMotionSetting,
} from "./reduce-motion";

describe("reduce motion setting (tri-state: true | false | null)", () => {
  it("enabling the switch stores explicit true", () => {
    expect(settingFromSwitch(true)).toBe(true);
  });

  it("disabling the switch stores explicit false — never null", () => {
    // Regression: the old handler wrote null on disable, silently falling
    // back to the system preference instead of honouring the user's choice.
    expect(settingFromSwitch(false)).toBe(false);
    expect(settingFromSwitch(false)).not.toBeNull();
  });

  it("null means follow the system default", () => {
    expect(resolveReduceMotion(null, true)).toBe(true);
    expect(resolveReduceMotion(null, false)).toBe(false);
  });

  it("explicit true and false override the system preference", () => {
    expect(resolveReduceMotion(true, false)).toBe(true);
    // The key regression scenario: user turns motion OFF while the system
    // prefers reduce-motion — the explicit false must win.
    expect(resolveReduceMotion(false, true)).toBe(false);
  });

  it("keeps true, false and null distinguishable end to end", () => {
    const systemOn = true;
    const states: ReduceMotionSetting[] = [null, settingFromSwitch(true), settingFromSwitch(false)];
    expect(states.map((s) => resolveReduceMotion(s, systemOn))).toEqual([true, true, false]);
    expect(new Set(states).size).toBe(3);
  });
});
