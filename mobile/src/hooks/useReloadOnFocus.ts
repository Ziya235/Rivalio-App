import { useCallback, useRef } from "react";
import { useFocusEffect } from "@react-navigation/native";

/**
 * Runs `reload` when the user comes back to a screen that stayed mounted
 * underneath another one. The first focus is skipped: useQuery loads then.
 */
export function useReloadOnFocus(reload: () => void) {
  const saved = useRef(reload);
  saved.current = reload;
  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      saved.current();
    }, []),
  );
}
