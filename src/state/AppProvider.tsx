import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";
import { AccessibilityInfo } from "react-native";
import type { AccentId, Palette } from "../theme/themes";
import { paletteFor } from "../theme/themes";
import { resolveReduceMotion, type ReduceMotionSetting } from "./reduce-motion";

/**
 * Session-only UI state for the launcher shell.
 * This store is in-memory on purpose: persistence arrives with the settings
 * service. Nothing here reflects installed content, hardware, or runtime state.
 */

export type PerformancePreset = "performance" | "balanced" | "quality";
export type ControlSensitivity = "low" | "medium" | "high";
export type ControlScale = "compact" | "default" | "large";

export interface AppState {
  accentId: AccentId;
  reduceMotion: boolean | null; // null = follow system
  selectedVersionId: string | null;
  selectedProfileId: string | null;
  performancePreset: PerformancePreset;
  sensitivity: ControlSensitivity;
  controlScale: ControlScale;
  notifications: boolean;
}

export type AppAction =
  | { type: "setAccent"; accentId: AccentId }
  | { type: "setReduceMotion"; value: boolean | null }
  | { type: "selectVersion"; id: string }
  | { type: "selectProfile"; id: string }
  | { type: "setPerformancePreset"; value: PerformancePreset }
  | { type: "setSensitivity"; value: ControlSensitivity }
  | { type: "setControlScale"; value: ControlScale }
  | { type: "setNotifications"; value: boolean }
  | { type: "resetSession" };

export const initialAppState: AppState = {
  accentId: "sakura",
  reduceMotion: null,
  selectedVersionId: "sample-sakura-smp",
  selectedProfileId: "sample-survival",
  performancePreset: "balanced",
  sensitivity: "medium",
  controlScale: "default",
  notifications: true,
};

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "setAccent":
      return { ...state, accentId: action.accentId };
    case "setReduceMotion":
      return { ...state, reduceMotion: action.value };
    case "selectVersion":
      return { ...state, selectedVersionId: action.id };
    case "selectProfile":
      return { ...state, selectedProfileId: action.id };
    case "setPerformancePreset":
      return { ...state, performancePreset: action.value };
    case "setSensitivity":
      return { ...state, sensitivity: action.value };
    case "setControlScale":
      return { ...state, controlScale: action.value };
    case "setNotifications":
      return { ...state, notifications: action.value };
    case "resetSession":
      return initialAppState;
    default:
      return state;
  }
}

export interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  /** Resolved reduce-motion flag (system preference or user override). */
  reduceMotion: boolean;
  palette: Palette;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialAppState);
  const [systemReduceMotion, setSystemReduceMotion] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) setSystemReduceMotion(Boolean(enabled));
      })
      .catch(() => {
        // Keep the conservative default when the platform does not report it.
      });
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      (enabled: boolean) => setSystemReduceMotion(Boolean(enabled)),
    );
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  const reduceMotion = resolveReduceMotion(state.reduceMotion, systemReduceMotion);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      dispatch,
      reduceMotion,
      palette: paletteFor(state.accentId),
    }),
    [state, reduceMotion],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}

export function usePalette(): Palette {
  return useApp().palette;
}

/** Convenience hook: stable action creators over the reducer. */
export function useAppActions() {
  const { dispatch } = useApp();
  return useMemo(
    () => ({
      setAccent: (accentId: AccentId) => dispatch({ type: "setAccent", accentId }),
      setReduceMotion: (value: boolean | null) => dispatch({ type: "setReduceMotion", value }),
      selectVersion: (id: string) => dispatch({ type: "selectVersion", id }),
      selectProfile: (id: string) => dispatch({ type: "selectProfile", id }),
      setPerformancePreset: (value: PerformancePreset) =>
        dispatch({ type: "setPerformancePreset", value }),
      setSensitivity: (value: ControlSensitivity) => dispatch({ type: "setSensitivity", value }),
      setControlScale: (value: ControlScale) => dispatch({ type: "setControlScale", value }),
      setNotifications: (value: boolean) => dispatch({ type: "setNotifications", value }),
      resetSession: () => dispatch({ type: "resetSession" }),
    }),
    [dispatch],
  );
}

/** Stable identity hook for values that must not change across renders. */
export function useStableCallback<A extends unknown[], R>(fn: (...args: A) => R) {
  return useCallback(fn, []);
}
