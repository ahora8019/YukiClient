import type { DeviceProfile } from "../../contracts/devices";
import type { LauncherModule, ModuleContext, ModuleDescriptor } from "../../core/contracts/module";
import { createEmptyDeviceProfile, mergeDeviceProfile } from "./device-profile";

/**
 * Devices module: holds the latest collected device profile. Until the
 * Device Profiler service (native) reports facts, every field stays
 * honestly unavailable — never zero or invented.
 */
export class DevicesModule implements LauncherModule {
  readonly descriptor: ModuleDescriptor = {
    id: "devices",
    version: "1.0.0",
    dependencies: [],
  };

  private profile: DeviceProfile = createEmptyDeviceProfile();

  async initialize(_context: ModuleContext): Promise<void> {
    this.profile = createEmptyDeviceProfile();
  }

  getProfile(): DeviceProfile {
    return this.profile;
  }

  /** Incremental collection merge (partial facts never clobber known data). */
  recordCollection(patch: Partial<DeviceProfile>): DeviceProfile {
    this.profile = mergeDeviceProfile(this.profile, patch);
    return this.profile;
  }
}
