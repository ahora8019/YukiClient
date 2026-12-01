/**
 * UI-facing availability only. These values are not connected to a runtime,
 * and must not be used to infer installed content or hardware compatibility.
 */
export type CapabilityStatus = "not-connected" | "planned";

export interface Capability {
  readonly status: CapabilityStatus;
  readonly title: string;
  readonly description: string;
}

export const capabilities = {
  runtime: {
    status: "not-connected",
    title: "Game runtime not connected",
    description: "Minecraft cannot be launched from this build. The runtime integration is a separate engineering track.",
  },
  versions: {
    status: "not-connected",
    title: "Version manager not connected",
    description: "Version browsing shows labelled sample entries until the version service is wired in.",
  },
  profiles: {
    status: "not-connected",
    title: "Profile service not connected",
    description: "Profiles below are labelled samples. Real profiles arrive with the launcher core.",
  },
  library: {
    status: "not-connected",
    title: "Library management not connected",
    description: "Mods and resource packs are planned for a future milestone.",
  },
  device: {
    status: "not-connected",
    title: "Device profiler not connected",
    description: "Hardware details and recommendations are not available yet.",
  },
  settings: {
    status: "planned",
    title: "Preferences preview",
    description: "These controls shape this session only. Persistence arrives with the settings service.",
  },
  activity: {
    status: "not-connected",
    title: "Activity feed not connected",
    description: "Entries below are labelled samples used to preview the layout.",
  },
  modLoaders: {
    status: "planned",
    title: "Mod loader support planned",
    description: "Fabric, Forge, NeoForge and Quilt integration is planned for a later milestone.",
  },
} as const satisfies Record<string, Capability>;
