import type { Profile } from "../../contracts/profiles";
import type { JavaRuntimeInfo, JvmConfig } from "../../contracts/runtime";
import type { VersionMeta } from "../../contracts/versions";
import { err, ok, type Result } from "../../shared/types";
import { makeValidationError, type ValidationError } from "../errors/launcher-error";

/**
 * Launch pipeline planning (NOT execution).
 *
 * `buildLaunchPlan` composes the ordered stage list the future engine will
 * walk through. Nothing in this file starts a process, touches a JVM, or
 * downloads assets — those belong to later milestones.
 */

export const LAUNCH_STAGES = [
  "validate-profile",
  "resolve-version",
  "select-runtime",
  "configure-jvm",
  "load-native-libraries",
  "init-graphics",
  "start-process",
] as const;

export type LaunchStageName = (typeof LAUNCH_STAGES)[number];

/** Initial JVM heap floor; capped by the profile's max for tiny allocations. */
export const DEFAULT_JVM_MIN_MEMORY_MB = 256;

export interface LaunchPlan {
  readonly profileId: string;
  readonly versionId: string;
  readonly runtimeId: string;
  readonly jvmArgs: readonly string[];
  readonly stages: readonly LaunchStageName[];
}

export interface LaunchPlanInput {
  readonly profile: Profile;
  /** Full inheritance chain for the profile version, root ancestor first. */
  readonly versionChain: readonly VersionMeta[];
  readonly runtime: JavaRuntimeInfo;
}

export interface LaunchPlanDeps {
  /** Injected from the runtime module — keeps core free of module imports. */
  buildJvmArgs(config: JvmConfig): readonly string[];
}

export function buildLaunchPlan(
  deps: LaunchPlanDeps,
  input: LaunchPlanInput,
): Result<LaunchPlan, readonly ValidationError[]> {
  const { profile, versionChain, runtime } = input;
  const errors: ValidationError[] = [];

  if (versionChain.length === 0) {
    errors.push(makeValidationError("versionChain", "must not be empty"));
  } else {
    const leaf = versionChain[versionChain.length - 1];
    if (leaf === undefined || leaf.id !== profile.versionId) {
      errors.push(
        makeValidationError(
          "versionChain",
          `chain must end at profile version "${profile.versionId}"`,
        ),
      );
    }
  }

  if (errors.length > 0) {
    return err(errors);
  }

  let jvmArgs: readonly string[];
  try {
    jvmArgs = deps.buildJvmArgs({
      minMemoryMb: Math.min(DEFAULT_JVM_MIN_MEMORY_MB, profile.memoryMb),
      maxMemoryMb: profile.memoryMb,
      extraArgs: [],
    });
  } catch (cause) {
    return err([
      makeValidationError("jvmArgs", cause instanceof Error ? cause.message : "invalid JVM configuration"),
    ]);
  }

  return ok({
    profileId: profile.id,
    versionId: profile.versionId,
    runtimeId: runtime.id,
    jvmArgs,
    stages: [...LAUNCH_STAGES],
  });
}
