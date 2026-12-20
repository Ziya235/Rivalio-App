import { useEffect, useRef } from "react";
import { Animated, Easing, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../theme/ThemeContext";

const HALF_BOUNCE_MS = 450;

/** Bouncing football shown while data loads (web twin: BallLoader.tsx). */
export function BallLoader({ size = 44 }: { size?: number }) {
  const { c } = useTheme();
  const height = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const move = (toValue: number, easing: (t: number) => number) =>
      Animated.timing(height, { toValue, duration: HALF_BOUNCE_MS, easing, useNativeDriver: true });
    const animation = Animated.parallel([
      Animated.loop(Animated.sequence([move(1, Easing.out(Easing.quad)), move(0, Easing.in(Easing.quad))])),
      Animated.loop(
        Animated.timing(spin, { toValue: 1, duration: HALF_BOUNCE_MS * 4, easing: Easing.linear, useNativeDriver: true }),
      ),
    ]);
    animation.start();
    return () => animation.stop();
  }, [height, spin]);

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Yüklənir"
      style={{ alignItems: "center", paddingTop: size * 0.9 }}
    >
      <Animated.View
        style={{
          transform: [
            { translateY: height.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.85] }) },
            { rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] }) },
          ],
        }}
      >
        <Ionicons name="football" size={size} color={c.ink} />
      </Animated.View>
      <Animated.View
        style={{
          width: size * 0.8,
          height: size * 0.12,
          marginTop: 4,
          borderRadius: size,
          backgroundColor: c.brand,
          opacity: height.interpolate({ inputRange: [0, 1], outputRange: [0.65, 0.2] }),
          transform: [{ scaleX: height.interpolate({ inputRange: [0, 1], outputRange: [1, 0.5] }) }],
        }}
      />
    </View>
  );
}
