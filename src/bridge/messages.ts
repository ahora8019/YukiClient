import { isJsonValue, type JsonValue } from "../shared/types";

/**
 * Typed message envelope for the future React Native ↔ native bridge.
 *
 * The transport (Turbo Module / JNI / Swift bridge) is undecided; these
 * contracts let both sides agree on shapes now and are validated by tests.
 */

export interface BridgeRequest {
  readonly kind: "request";
  readonly id: string;
  readonly method: string;
  readonly payload: JsonValue;
}

export interface BridgeResponse {
  readonly kind: "response";
  readonly id: string;
  readonly ok: boolean;
  readonly payload?: JsonValue;
  readonly error?: { readonly code: string; readonly message: string };
}

export interface BridgeEvent {
  readonly kind: "event";
  readonly event: string;
  readonly payload: JsonValue;
}

export type BridgeMessage = BridgeRequest | BridgeResponse | BridgeEvent;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isBridgeMessage(value: unknown): value is BridgeMessage {
  if (!isRecord(value)) return false;

  switch (value["kind"]) {
    case "request":
      return (
        typeof value["id"] === "string" &&
        value["id"].length > 0 &&
        typeof value["method"] === "string" &&
        value["method"].length > 0 &&
        isJsonValue(value["payload"])
      );
    case "response": {
      if (typeof value["id"] !== "string" || value["id"].length === 0) return false;
      if (typeof value["ok"] !== "boolean") return false;
      const payload = value["payload"];
      if (payload !== undefined && !isJsonValue(payload)) return false;
      const error = value["error"];
      if (error !== undefined) {
        if (!isRecord(error)) return false;
        if (typeof error["code"] !== "string" || typeof error["message"] !== "string") return false;
      }
      return true;
    }
    case "event":
      return (
        typeof value["event"] === "string" &&
        value["event"].length > 0 &&
        isJsonValue(value["payload"])
      );
    default:
      return false;
  }
}
