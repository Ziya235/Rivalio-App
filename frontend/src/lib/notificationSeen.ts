/** Requests and invites have no "read" flag on the server; what was seen is kept per user in the browser. */
function seenStorageKey(userId: number) {
  return `rivalio.notificationSeen.${userId}`;
}

export function loadSeenKeys(userId: number) {
  try {
    const raw = localStorage.getItem(seenStorageKey(userId));
    if (!raw) return new Set<string>();
    const parsed = JSON.parse(raw) as unknown;
    return new Set(
      Array.isArray(parsed)
        ? parsed.filter((key): key is string => typeof key === "string")
        : [],
    );
  } catch {
    return new Set<string>();
  }
}

export function saveSeenKeys(userId: number, keys: Set<string>) {
  localStorage.setItem(seenStorageKey(userId), JSON.stringify([...keys]));
}
