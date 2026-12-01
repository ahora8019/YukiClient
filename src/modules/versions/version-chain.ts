import type { VersionMeta } from "../../contracts/versions";
import { err, ok, type Result } from "../../shared/types";
import { LauncherError } from "../../core/errors/launcher-error";

/**
 * Resolves the `inheritsFrom` chain of a version, ancestors first.
 *
 * Follows the official inheritance concept used by mod loaders. Detects
 * missing parents and cycles instead of looping forever.
 */
export function resolveVersionChain(
  versions: Readonly<Record<string, VersionMeta>>,
  versionId: string,
): Result<readonly VersionMeta[], LauncherError> {
  const chain: VersionMeta[] = [];
  const visited = new Set<string>();
  let currentId: string | undefined = versionId;

  while (currentId !== undefined) {
    if (visited.has(currentId)) {
      return err(
        new LauncherError(
          "VERSION_INHERITANCE_CYCLE",
          `inheritance cycle detected: ${[...visited, currentId].join(" -> ")}`,
          { details: { modules: [...visited] } },
        ),
      );
    }
    const current: VersionMeta | undefined = versions[currentId];
    if (!current) {
      const code = chain.length === 0 ? "VERSION_NOT_FOUND" : "VERSION_PARENT_MISSING";
      return err(
        new LauncherError(code, `version "${currentId}" is not in the manifest`, {
          details:
            chain.length === 0
              ? { versionId: currentId }
              : { missing: currentId, child: chain[0]?.id },
        }),
      );
    }
    visited.add(currentId);
    chain.push(current);
    currentId = current.inheritsFrom;
  }

  chain.reverse();
  return ok(chain);
}
