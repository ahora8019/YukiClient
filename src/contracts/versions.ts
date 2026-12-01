/**
 * Domain contracts: Minecraft version metadata.
 *
 * The shapes intentionally follow the official Minecraft version manifest
 * format (subset) so real metadata can be ingested later without redesign.
 * No assets are downloaded or redistributed in this milestone.
 */

export type VersionType = "release" | "snapshot" | "old_beta" | "old_alpha" | "custom";

export interface VersionLibraryArtifact {
  readonly path?: string;
  readonly sha1?: string;
  readonly size?: number;
  readonly url?: string;
}

export interface VersionLibrary {
  readonly name: string;
  readonly artifact?: VersionLibraryArtifact;
  /** Native classifier by OS key (e.g. "windows", "osx", "linux"). */
  readonly natives?: Readonly<Record<string, string>>;
}

export interface VersionAssetIndexRef {
  readonly id: string;
  readonly sha1: string;
  readonly size: number;
  readonly totalSize: number;
}

export interface VersionJavaRequirement {
  readonly component: string;
  readonly majorVersion: number;
}

export interface VersionMeta {
  readonly id: string;
  readonly type: VersionType;
  readonly mainClass: string;
  readonly inheritsFrom?: string;
  readonly javaVersion?: VersionJavaRequirement;
  readonly assetIndex?: VersionAssetIndexRef;
  readonly libraries: readonly VersionLibrary[];
}

export interface VersionManifest {
  readonly latest: { readonly release: string; readonly snapshot: string };
  readonly versions: readonly VersionMeta[];
}
