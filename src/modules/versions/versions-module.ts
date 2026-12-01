import type { VersionMeta } from "../../contracts/versions";
import type { LauncherModule, ModuleContext, ModuleDescriptor } from "../../core/contracts/module";
import { err, ok, type Result } from "../../shared/types";
import { LauncherError, type ValidationError } from "../../core/errors/launcher-error";
import { resolveVersionChain } from "./version-chain";
import { validateVersionMeta } from "./version-validation";

/**
 * Versions module: an in-memory registry of validated version metadata.
 * Manifest ingestion and downloads are future work; entries are registered
 * explicitly (e.g. from a manifest sync) and always revalidated.
 */
export class VersionsModule implements LauncherModule {
  readonly descriptor: ModuleDescriptor = {
    id: "versions",
    version: "1.0.0",
    dependencies: [],
  };

  private readonly registry = new Map<string, VersionMeta>();

  async initialize(_context: ModuleContext): Promise<void> {
    // Registry starts empty on purpose: nothing is installed yet.
  }

  registerVersion(input: unknown): Result<VersionMeta, readonly ValidationError[]> {
    const validated = validateVersionMeta(input);
    if (!validated.ok) {
      return err(validated.error);
    }
    this.registry.set(validated.value.id, validated.value);
    return ok(validated.value);
  }

  getVersion(id: string): VersionMeta | undefined {
    return this.registry.get(id);
  }

  getRegisteredIds(): readonly string[] {
    return [...this.registry.keys()];
  }

  resolveChain(versionId: string): Result<readonly VersionMeta[], LauncherError> {
    return resolveVersionChain(Object.fromEntries(this.registry), versionId);
  }
}
