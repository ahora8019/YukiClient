import { Platform } from "react-native";
import type { DeviceCollector, DeviceProfile } from "../contracts/devices";
import { mapPlatformToProfile, type PlatformSnapshot } from "./rn-device-mapping";

/**
 * React Native device-information provider.
 *
 * Collects the facts RN core genuinely exposes (see Platform.d.ts):
 * - Android: model/brand/manufacturer, OS release + API level
 * - iOS: OS version (device model needs the native adapter)
 * CPU, RAM, GPU and graphics capabilities are NOT observable from the JS
 * layer and always come back `not-collected` until the native adapter lands.
 */

function readSnapshot(): PlatformSnapshot {
  if (Platform.OS === "android") {
    const constants = Platform.constants;
    const model = `${constants.Manufacturer} ${constants.Model}`.trim();
    return {
      osFamily: "android",
      osVersion: String(constants.Release),
      model: model.length > 0 ? model : null,
    };
  }
  if (Platform.OS === "ios") {
    return { osFamily: "ios", osVersion: String(Platform.Version), model: null };
  }
  if (Platform.OS === "windows") {
    return { osFamily: "windows", osVersion: String(Platform.Version), model: null };
  }
  if (Platform.OS === "macos") {
    return { osFamily: "macos", osVersion: String(Platform.Version), model: null };
  }
  // web/unknown: no reliable OS facts — stay honest.
  return { osFamily: null, osVersion: null, model: null };
}

export class ReactNativeDeviceInfoProvider implements DeviceCollector {
  async collect(): Promise<DeviceProfile> {
    return mapPlatformToProfile(readSnapshot(), new Date().toISOString());
  }
}
