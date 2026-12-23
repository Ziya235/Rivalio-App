import { ActionSheetIOS, Alert, Platform } from "react-native";
import { useTheme } from "../theme/ThemeContext";
import { IconButton } from "./ui";

export type ActionMenuItem = {
  label: string;
  onPress: () => void;
  destructive?: boolean;
};

/** Opens the platform's native action list (same pattern as AdminMatchScreen's event menu). */
export function showActionMenu(title: string, items: ActionMenuItem[]) {
  if (Platform.OS === "ios") {
    const destructive = items.findIndex((item) => item.destructive);
    ActionSheetIOS.showActionSheetWithOptions(
      {
        title,
        options: ["İmtina", ...items.map((item) => item.label)],
        cancelButtonIndex: 0,
        destructiveButtonIndex: destructive >= 0 ? destructive + 1 : undefined,
      },
      (index) => {
        if (index > 0) items[index - 1]?.onPress();
      },
    );
    return;
  }
  Alert.alert(title, undefined, [
    { text: "İmtina", style: "cancel" },
    ...items.map((item) => ({
      text: item.label,
      style: item.destructive ? ("destructive" as const) : ("default" as const),
      onPress: item.onPress,
    })),
  ]);
}

/**
 * "⋯" button for secondary actions on a card or screen (44×44 touch target).
 * Destructive actions live here rather than as buttons on the card.
 */
export function ActionMenuButton({
  title,
  items,
  label = "Əlavə əməliyyatlar",
  disabled,
}: {
  title: string;
  items: ActionMenuItem[];
  label?: string;
  disabled?: boolean;
}) {
  const { c } = useTheme();
  if (items.length === 0) return null;
  return (
    <IconButton
      icon="ellipsis-horizontal"
      label={label}
      color={disabled ? c.textFaint : c.textMuted}
      onPress={() => {
        if (!disabled) showActionMenu(title, items);
      }}
    />
  );
}
