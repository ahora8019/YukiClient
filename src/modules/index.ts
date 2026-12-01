export { ProfileManager } from "./profiles/profile-manager";
export { ProfilesModule } from "./profiles/profiles-module";
export {
  PROFILE_DISPLAY_NAME_MAX_LENGTH,
  PROFILE_ID_PATTERN,
  PROFILE_MEMORY_MAX_MB,
  PROFILE_MEMORY_MIN_MB,
  validateProfile,
} from "./profiles/profile-validation";
export { VersionsModule } from "./versions/versions-module";
export { resolveVersionChain } from "./versions/version-chain";
export { validateVersionId, validateVersionMeta, VERSION_ID_PATTERN } from "./versions/version-validation";
export { RuntimeModule } from "./runtime/runtime-module";
export { isRuntimeCompatible, selectRuntime } from "./runtime/runtime-compatibility";
export { buildJvmArgs, validateJvmConfig, MAX_JVM_MEMORY_MB, MIN_JVM_MEMORY_MB } from "./runtime/jvm-config";
export { DevicesModule } from "./devices/devices-module";
export { createEmptyDeviceProfile, mergeDeviceProfile } from "./devices/device-profile";
export { PerformanceModule } from "./performance/performance-module";
export { summarizeFrameStats } from "./performance/frame-stats";
export {
  LOW_MAX_CORES,
  LOW_MAX_MEMORY_MB,
  QUALITY_MIN_CORES,
  QUALITY_MIN_MEMORY_MB,
  recommendPreset,
  type HardwareFacts,
} from "./performance/preset-recommendation";
