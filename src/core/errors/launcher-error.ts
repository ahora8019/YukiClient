/**
 * Central error type for the launcher core.
 *
 * Every failure that crosses a module boundary is expressed as a
 * `LauncherError` with a stable machine-readable code so that UI layers and
 * future native bridges can react without parsing message strings.
 */

export type ErrorCode =
  | "CORE_DUPLICATE_MODULE"
  | "CORE_MODULE_INVALID"
  | "CORE_MISSING_DEPENDENCY"
  | "CORE_DEPENDENCY_CYCLE"
  | "CORE_INVALID_STATE"
  | "CORE_MODULE_INIT_FAILED"
  | "CORE_MODULE_SHUTDOWN_FAILED"
  | "CORE_BOOTSTRAP_FAILED"
  | "PROFILE_INVALID"
  | "PROFILE_NOT_FOUND"
  | "VERSION_INVALID"
  | "VERSION_NOT_FOUND"
  | "VERSION_INHERITANCE_CYCLE"
  | "VERSION_PARENT_MISSING"
  | "RUNTIME_INCOMPATIBLE"
  | "RUNTIME_NONE_AVAILABLE"
  | "JVM_CONFIG_INVALID"
  | "LAUNCH_PLAN_INVALID"
  | "STORAGE_ERROR"
  | "BRIDGE_MESSAGE_INVALID"
  | "PLATFORM_CAPABILITY_UNAVAILABLE";

export interface ValidationError {
  readonly field: string;
  readonly message: string;
}

export interface LauncherErrorOptions {
  readonly moduleId?: string;
  readonly details?: Readonly<Record<string, unknown>>;
  readonly cause?: unknown;
}

export class LauncherError extends Error {
  readonly code: ErrorCode;
  readonly moduleId: string | undefined;
  readonly details: Readonly<Record<string, unknown>> | undefined;
  readonly cause: unknown;

  constructor(code: ErrorCode, message: string, options: LauncherErrorOptions = {}) {
    super(message);
    this.name = "LauncherError";
    this.code = code;
    this.moduleId = options.moduleId;
    this.details = options.details;
    this.cause = options.cause;
  }
}

export function isLauncherError(value: unknown): value is LauncherError {
  return value instanceof LauncherError;
}

export function makeValidationError(field: string, message: string): ValidationError {
  return { field, message };
}
