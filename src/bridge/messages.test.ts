import { isBridgeMessage, type BridgeMessage } from "./messages";

describe("isBridgeMessage", () => {
  it("accepts well-formed request, response and event messages", () => {
    const request: BridgeMessage = {
      kind: "request",
      id: "req-1",
      method: "runtime.detect",
      payload: { deep: { list: [1, 2] } },
    };
    const responseOk: BridgeMessage = { kind: "response", id: "req-1", ok: true, payload: { runtimes: [] } };
    const responseErr: BridgeMessage = {
      kind: "response",
      id: "req-1",
      ok: false,
      error: { code: "PLATFORM_CAPABILITY_UNAVAILABLE", message: "no bridge" },
    };
    const event: BridgeMessage = { kind: "event", event: "device.updated", payload: null };

    expect(isBridgeMessage(request)).toBe(true);
    expect(isBridgeMessage(responseOk)).toBe(true);
    expect(isBridgeMessage(responseErr)).toBe(true);
    expect(isBridgeMessage(event)).toBe(true);
  });

  it("rejects malformed envelopes", () => {
    expect(isBridgeMessage(null)).toBe(false);
    expect(isBridgeMessage("request")).toBe(false);
    expect(isBridgeMessage({ kind: "request", id: "x" })).toBe(false); // missing method/payload
    expect(isBridgeMessage({ kind: "request", id: "x", method: "m", payload: undefined })).toBe(false);
    expect(isBridgeMessage({ kind: "response", id: "x", ok: "yes" })).toBe(false);
    expect(isBridgeMessage({ kind: "event", event: "", payload: 1 })).toBe(false);
    expect(isBridgeMessage({ kind: "unknown", payload: 1 })).toBe(false);
    expect(isBridgeMessage({ kind: "event", event: "e", payload: Number.NaN })).toBe(false);
    expect(isBridgeMessage({ kind: "response", id: "x", ok: true, error: { code: 1, message: "m" } })).toBe(false);
  });
});
