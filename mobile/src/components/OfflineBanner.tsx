import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { connectivity } from "../api/connectivity";
import { useAuth } from "../context/AuthContext";
import { useRealtime } from "../context/RealtimeContext";
import { reloadMountedQueries } from "../hooks/useQuery";
import { realtime } from "../sockets/socket";
import { ff, font, spacing } from "../theme";
import { makeStyles, useTheme } from "../theme/ThemeContext";

// The socket is briefly down on every app start and return from background.
const SOCKET_GRACE_MS = 4000;

export function useConnectionLost(): boolean {
  const { status } = useAuth();
  const { isConnected } = useRealtime();
  const [apiOffline, setApiOffline] = useState(connectivity.isOffline());
  const [socketLost, setSocketLost] = useState(false);

  useEffect(() => connectivity.subscribe(setApiOffline), []);

  useEffect(() => {
    if (isConnected || status !== "authenticated") {
      setSocketLost(false);
      return;
    }
    const timer = setTimeout(() => setSocketLost(true), SOCKET_GRACE_MS);
    return () => clearTimeout(timer);
  }, [isConnected, status]);

  return apiOffline || socketLost;
}

/**
 * Shown on top of every signed-in screen while the server cannot be reached, so
 * cached lists are not mistaken for current ones. "Yenidən yoxla" reconnects the
 * socket and reloads what is on screen; the banner goes once a request succeeds.
 */
export function OfflineBanner() {
  const { status } = useAuth();
  const { refreshNotifications } = useRealtime();
  const lost = useConnectionLost();
  const { c } = useTheme();
  const styles = useStyles();
  const [checking, setChecking] = useState(false);

  if (status !== "authenticated" || !lost) return null;

  const retry = async () => {
    setChecking(true);
    realtime.resume();
    reloadMountedQueries();
    await refreshNotifications();
    setChecking(false);
  };

  return (
    <View style={styles.bar} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Ionicons name="cloud-offline-outline" size={16} color={c.amber} />
      <Text style={styles.text}>Bağlantı yoxdur. Göstərilən məlumatlar köhnə ola bilər.</Text>
      <Pressable
        onPress={() => void retry()}
        disabled={checking}
        accessibilityRole="button"
        accessibilityLabel="Bağlantını yenidən yoxla"
        hitSlop={6}
        style={({ pressed }) => [styles.action, (pressed || checking) && { opacity: 0.6 }]}
      >
        <Text style={styles.actionText}>{checking ? "Yoxlanır..." : "Yenidən yoxla"}</Text>
      </Pressable>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    backgroundColor: c.amberSoft,
    minHeight: 44,
  },
  text: { flex: 1, fontSize: font.xs, color: c.amber, fontFamily: ff.bold, paddingVertical: 6 },
  action: { minHeight: 44, minWidth: 44, justifyContent: "center", paddingHorizontal: spacing.sm },
  actionText: { fontSize: font.xs, color: c.ink, fontFamily: ff.bold, textDecorationLine: "underline" },
}));
