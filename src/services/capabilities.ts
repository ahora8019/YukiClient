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
    description: "Minecraft cannot be launched from this preview.",
  },
  versions: {
    status: "not-connected",
    title: "Version manager not connected",
    description: "Versions can be managed here in a future milestone.",
  },
  library: {
    status: "not-connected",
    title: "Library management not connected",
    description: "Profiles, mods, and resource packs are planned for a future milestone.",
  },
  device: {
    status: "not-connected",
    title: "Device profiler not connected",
    description: "Hardware details and recommendations are not available yet.",
  },
  settings: {
    status: "planned",
    title: "Preferences are not available yet",
    description: "Launcher settings will be added in a future milestone.",
  },
} as const satisfies Record<string, Capability>;
