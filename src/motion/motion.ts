import { useEffect } from "react";
import {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { motion } from "../theme/tokens";
import { useApp } from "../state/AppProvider";

/**
 * Motion helpers. All animation is opt-out via reduce motion and kept cheap:
 * UI-thread transforms only, no continuous loops, no blur.
 */

export function usePressScale(enabled = true, target = 0.97) {
  const { reduceMotion } = useApp();
  const scale = useSharedValue(1);
  const active = enabled && !reduceMotion;

  const onPressIn = () => {
    if (!active) return;
    scale.value = withSpring(target, motion.spring.snappy);
  };
  const onPressOut = () => {
    if (!active) return;
    scale.value = withSpring(1, motion.spring.snappy);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return { onPressIn, onPressOut, animatedStyle, animated: active };
}

/**
 * Animates a shared offset toward `target` (used by tab/segment indicators).
 * Returns nothing when motion is reduced — callers still get a correct static position.
 */
export function useAnimatedOffset(
  target: number,
  deps: readonly unknown[],
): SharedValue<number> {
  const { reduceMotion } = useApp();
  const offset = useSharedValue(target);

  useEffect(() => {
    offset.value = reduceMotion
      ? target
      : withTiming(target, { duration: motion.duration.base });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, reduceMotion, ...deps]);

  return offset;
}
