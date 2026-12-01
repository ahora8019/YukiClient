import type { IconName } from "../components/ui/AppIcon";

/**
 * Clearly-labelled sample data for UI development and previews.
 *
 * This file is intentionally isolated from future real services: every value
 * exported here is fictional and must be presented in the UI with a visible
 * SAMPLE marker. Never treat these entries as installed content, hardware
 * facts, account data, or runtime state.
 */

export const SAMPLE_BADGE = "SAMPLE";

export type VersionKind = "release" | "snapshot" | "modded";
export type LoaderName = "Fabric" | "Forge" | "NeoForge" | "Quilt";

export interface SampleVersion {
  readonly id: string;
  readonly name: string;
  readonly mcVersion: string;
  readonly kind: VersionKind;
  readonly loader?: LoaderName;
  readonly sizeMb: number;
  readonly note: string;
}

export const sampleVersions: readonly SampleVersion[] = [
  {
    id: "sample-sakura-smp",
    name: "Sakura SMP",
    mcVersion: "1.21.4",
    kind: "release",
    sizeMb: 412,
    note: "Vanilla release profile",
  },
  {
    id: "sample-pvp-legacy",
    name: "PvP Legacy",
    mcVersion: "1.8.9",
    kind: "release",
    sizeMb: 186,
    note: "Classic competitive build",
  },
  {
    id: "sample-fabric-adventure",
    name: "Fabric Adventure",
    mcVersion: "1.20.1",
    kind: "modded",
    loader: "Fabric",
    sizeMb: 538,
    note: "Modded exploration setup",
  },
  {
    id: "sample-snapshot-lab",
    name: "Snapshot Lab",
    mcVersion: "25w46a",
    kind: "snapshot",
    sizeMb: 397,
    note: "Preview features sandbox",
  },
];

export interface SampleProfile {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly versionId: string;
  readonly memoryMb: number;
  readonly icon: IconName;
}

export const sampleProfiles: readonly SampleProfile[] = [
  {
    id: "sample-survival",
    name: "Sakura Survival",
    description: "Long-term world with friends",
    versionId: "sample-sakura-smp",
    memoryMb: 2048,
    icon: "flower",
  },
  {
    id: "sample-pvp",
    name: "PvP Arena",
    description: "Lightweight competitive preset",
    versionId: "sample-pvp-legacy",
    memoryMb: 1024,
    icon: "flash",
  },
  {
    id: "sample-creative",
    name: "Creative Build",
    description: "Large builds and experiments",
    versionId: "sample-fabric-adventure",
    memoryMb: 3072,
    icon: "brush",
  },
];

export interface SampleActivityItem {
  readonly id: string;
  readonly title: string;
  readonly detail: string;
  readonly time: string;
  readonly icon: IconName;
}

export const sampleActivity: readonly SampleActivityItem[] = [
  {
    id: "sample-activity-1",
    title: "Profile previewed",
    detail: "Sakura Survival · 2 GB",
    time: "Sample",
    icon: "person",
  },
  {
    id: "sample-activity-2",
    title: "Version selected",
    detail: "Sakura SMP · 1.21.4",
    time: "Sample",
    icon: "cube",
  },
  {
    id: "sample-activity-3",
    title: "Preset changed",
    detail: "Performance · Balanced",
    time: "Sample",
    icon: "speedometer",
  },
];

export const memoryOptionsMb = [512, 1024, 2048, 3072] as const;

export function formatMemory(mb: number): string {
  return mb >= 1024 ? `${mb / 1024} GB` : `${mb} MB`;
}
