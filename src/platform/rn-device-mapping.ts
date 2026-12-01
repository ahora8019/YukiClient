import type { DeviceProfile, OsId } from "../contracts/devices";
import { unavailable } from "../shared/types";
import { createEmptyDeviceProfile } from "../modules/devices/device-profile";

/**
 * Pure mapping from a platform snapshot to a `DeviceProfile`.
 *
 * The snapshot contains only facts the current React Native layer genuinely
 * reports (OS family/version, device model on Android). Every hardware fact
 * the JS layer cannot observe stays `not-collected` until the native adapter
 * provides it — never fabricated.
 */
export interface PlatformSnapshot {
  /** OS family, or null when the platform cannot report one (e.g. web). */
  readonly osFamily: OsId | null;
  /** OS version string as reported by the platform, or null when unknown. */
  readonly osVersion: string | null;
  /** Device model string, or null when the platform does not report it. */
  readonly model: string | null;
}

export function mapPlatformToProfile(
  snapshot: PlatformSnapshot,
  collectedAt: string | null = null,
): DeviceProfile {
  return {
    ...createEmptyDeviceProfile(),
    collectedAt,
    model: snapshot.model !== null ? { available: true, value: snapshot.model } : unavailable("not-collected"),
    osFamily:
      snapshot.osFamily !== null
        ? { available: true, value: snapshot.osFamily }
        : unavailable("not-collected"),
    osVersion:
      snapshot.osVersion !== null
        ? { available: true, value: snapshot.osVersion }
        : unavailable("not-collected"),
  };
}
