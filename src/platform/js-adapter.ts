import type { Available } from "../shared/types";
import { unavailable } from "../shared/types";
import type {
  GraphicsCapabilities,
  OsInfo,
  PlatformAdapter,
  PlatformId,
} from "../contracts/platform";
import type { DeviceCollector } from "../contracts/devices";
import type { JavaRuntimeInfo } from "../contracts/runtime";
import { createEmptyDeviceProfile } from "../modules/devices/device-profile";

/**
 * JavaScript reference implementation of `PlatformAdapter`.
 *
 * The pure-JS layer cannot observe real OS, GPU or JVM facts, so every
 * capability honestly reports `not-collected` and the runtime list is empty
 * (meaning "none detected"). The future Android native adapter (Kotlin/JNI)
 * and iOS adapter replace this class behind the same interface. This is a
 * deliberate, documented fallback — never a fake hardware source.
 */
export class JsPlatformAdapter implements PlatformAdapter {
  /** Identity must be supplied by the host; "unknown" until then. */
  readonly platformId: PlatformId;

  constructor(platformId: PlatformId = "unknown") {
    this.platformId = platformId;
  }

  async getOsInfo(): Promise<Available<OsInfo>> {
    return unavailable("not-collected");
  }

  async getGraphicsCapabilities(): Promise<Available<GraphicsCapabilities>> {
    return unavailable("not-collected");
  }

  async listJavaRuntimes(): Promise<readonly JavaRuntimeInfo[]> {
    return [];
  }

  getDeviceCollector(): DeviceCollector {
    return {
      collect: async () => createEmptyDeviceProfile(),
    };
  }
}
