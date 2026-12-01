import type { CompatibilityReport, CompatibilityThresholds } from "../contracts/compatibility";
import type { DeviceCollector, DeviceProfile } from "../contracts/devices";
import { analyzeDeviceCompatibility } from "../modules/device-compat/analysis";

/**
 * Device compatibility service (composition glue).
 *
 * The collector is injected: the app passes the React Native provider, tests
 * pass fixture collectors. Analysis stays pure in the device-compat module.
 * Collector failures propagate explicitly — the UI decides how to surface
 * them; nothing is swallowed here.
 */

export interface DeviceCompatSnapshot {
  readonly profile: DeviceProfile;
  readonly report: CompatibilityReport;
}

export interface DeviceCompatService {
  refresh(): Promise<DeviceCompatSnapshot>;
}

export function createDeviceCompatService(
  collector: DeviceCollector,
  thresholds?: CompatibilityThresholds,
): DeviceCompatService {
  return {
    async refresh(): Promise<DeviceCompatSnapshot> {
      const profile = await collector.collect();
      return {
        profile,
        report: analyzeDeviceCompatibility(profile, thresholds),
      };
    },
  };
}
