import type { JavaRuntimeInfo, RuntimeRequirement } from "../../contracts/runtime";
import { err, ok, type Result } from "../../shared/types";
import { LauncherError } from "../../core/errors/launcher-error";

/**
 * Pure Java runtime compatibility rules.
 *
 * Policy (documented): a runtime is compatible when its major version is at
 * least the required minimum and, when a maximum is set, no greater than it.
 * Selection prefers the exact preferred major, then bundled sources, then the
 * lowest sufficient major, then the runtime id for determinism.
 *
 * Note for the runtime strategy: modded pipelines may later require an exact
 * major; such constraints are modelled with min === max.
 */

const SOURCE_RANK: Readonly<Record<JavaRuntimeInfo["source"], number>> = {
  bundled: 0,
  "user-provided": 1,
  system: 2,
  unknown: 3,
};

export function isRuntimeCompatible(
  runtime: JavaRuntimeInfo,
  requirement: RuntimeRequirement,
): boolean {
  if (runtime.majorVersion < requirement.minMajor) return false;
  if (requirement.maxMajor !== undefined && runtime.majorVersion > requirement.maxMajor) {
    return false;
  }
  return true;
}

export function selectRuntime(
  runtimes: readonly JavaRuntimeInfo[],
  requirement: RuntimeRequirement,
): Result<JavaRuntimeInfo, LauncherError> {
  const compatible = runtimes.filter((runtime) => isRuntimeCompatible(runtime, requirement));
  if (compatible.length === 0) {
    return err(
      new LauncherError(
        "RUNTIME_NONE_AVAILABLE",
        `no compatible Java runtime (need major >= ${requirement.minMajor}` +
          (requirement.maxMajor !== undefined ? ` and <= ${requirement.maxMajor}` : "") +
          ")",
        { details: { minMajor: requirement.minMajor, maxMajor: requirement.maxMajor ?? null } },
      ),
    );
  }

  const sorted = [...compatible].sort((a, b) => {
    const preferredA = a.majorVersion === requirement.preferredMajor ? 0 : 1;
    const preferredB = b.majorVersion === requirement.preferredMajor ? 0 : 1;
    if (preferredA !== preferredB) return preferredA - preferredB;

    const sourceDiff = SOURCE_RANK[a.source] - SOURCE_RANK[b.source];
    if (sourceDiff !== 0) return sourceDiff;

    if (a.majorVersion !== b.majorVersion) return a.majorVersion - b.majorVersion;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });

  const winner = sorted[0];
  if (winner === undefined) {
    return err(new LauncherError("RUNTIME_NONE_AVAILABLE", "selection produced no runtime"));
  }
  return ok(winner);
}
