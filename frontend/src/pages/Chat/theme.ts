export type ChatTheme = ReturnType<typeof getChatTheme>;

export function getChatTheme() {
  return {
    bg: "bg-bg",
    sidebarBorder: "border-default",
    panelBg: "bg-transparent",
    threadBg: "",
    headerBg: "",
    emptyPaneBg: "",
    titleText: "text-primary",
    mutedText: "text-secondary",
    softText: "text-tertiary",
    inputBg: "bg-surface-2 border-default text-primary placeholder:text-tertiary",
    searchIcon: "text-tertiary",
    listHover: "hover:bg-surface-2",
    listActive: "bg-brand-muted border-r-2 border-brand",
    onlineDot: "bg-brand",
    onlineDotBorder: "border-surface-1",
    accent: "text-brand",
    accentBg: "bg-brand text-on-brand hover:bg-brand-hover",
    unreadBadge: "bg-brand text-on-brand",
    theirBubble: "bg-surface-2 text-primary border border-default rounded-tl-sm",
    theirBubbleTime: "text-tertiary",
    myBubble: "bg-brand text-on-brand rounded-tr-sm",
    myBubbleTime: "text-on-brand/70 text-right",
    emptyState: "text-secondary",
    newMsgBtn: "bg-surface-2 border-default text-primary shadow-overlay",
    backBtn: "text-secondary hover:text-primary",
    loadOlderBtn: "text-secondary hover:text-primary",
  };
}
