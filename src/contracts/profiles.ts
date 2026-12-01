/**
 * Domain contracts: launch profiles.
 * Pure types shared by core, modules and future native bridges.
 */

export type PerformancePreset = "performance" | "balanced" | "quality";
export type ModLoaderType = "fabric" | "forge" | "neoforge" | "quilt";
export type GameSettingValue = string | number | boolean;

export interface ModLoaderConfig {
  readonly type: ModLoaderType;
  readonly version?: string;
}

export interface Profile {
  readonly id: string;
  readonly displayName: string;
  readonly versionId: string;
  readonly runtimeId?: string;
  readonly memoryMb: number;
  readonly performancePreset: PerformancePreset;
  readonly modLoader?: ModLoaderConfig;
  readonly gameSettings?: Readonly<Record<string, GameSettingValue>>;
}
