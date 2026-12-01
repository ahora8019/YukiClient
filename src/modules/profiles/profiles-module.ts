import type { LauncherModule, ModuleContext, ModuleDescriptor } from "../../core/contracts/module";
import { ProfileManager } from "./profile-manager";

/**
 * Profiles module: owns profile persistence behind the core context.
 * The manager is created at initialization with the injected storage.
 */
export class ProfilesModule implements LauncherModule {
  readonly descriptor: ModuleDescriptor = {
    id: "profiles",
    version: "1.0.0",
    dependencies: [],
  };

  private manager: ProfileManager | null = null;

  async initialize(context: ModuleContext): Promise<void> {
    this.manager = new ProfileManager(context.storage);
  }

  async shutdown(): Promise<void> {
    this.manager = null;
  }

  getManager(): ProfileManager {
    if (!this.manager) {
      throw new Error("ProfilesModule is not initialized");
    }
    return this.manager;
  }
}
