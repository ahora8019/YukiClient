/**
 * Reduce-motion setting semantics (pure, UI-independent).
 *
 * Tri-state model:
 * - `true`  — user explicitly enabled reduce motion
 * - `false` — user explicitly disabled reduce motion
 * - `null`  — follow the system accessibility preference (default)
 */

export type ReduceMotionSetting = boolean | null;

/**
 * Settings-switch contract: a switch expresses a binary choice, so it writes
 * explicit `true`/`false`. Only the untouched default stays `null`.
 */
export function settingFromSwitch(checked: boolean): ReduceMotionSetting {
  return checked;
}

/** Effective flag: explicit user override wins; `null` falls back to system. */
export function resolveReduceMotion(
  setting: ReduceMotionSetting,
  systemReduceMotion: boolean,
): boolean {
  return setting ?? systemReduceMotion;
}
