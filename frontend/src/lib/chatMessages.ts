import type { ChatMessage } from "../api/chat";

/** What the backend's send_message acknowledgement carries (socket.handlers.js). */
export type SendMessageAck =
  | { ok: true; message: ChatMessage }
  | { ok: false; error: string; status?: number; clientMessageId?: string };

/** How long the sender waits for the server to confirm a message. */
export const SEND_ACK_TIMEOUT_MS = 10_000;

const isLocal = (m: ChatMessage) => m.status === "pending" || m.status === "failed";

/**
 * Oldest-first upsert of one message. A stored message replaces the local copy
 * with the same clientMessageId (pending or failed) and is never added twice.
 */
export function upsertMessage(current: ChatMessage[], incoming: ChatMessage): ChatMessage[] {
  if (!isLocal(incoming) && current.some((m) => !isLocal(m) && m.id === incoming.id)) {
    return current.filter((m) => !(isLocal(m) && incoming.clientMessageId && m.clientMessageId === incoming.clientMessageId));
  }
  if (incoming.clientMessageId) {
    const index = current.findIndex((m) => m.clientMessageId === incoming.clientMessageId);
    if (index >= 0) {
      // A stored copy is never downgraded back to pending/failed.
      if (isLocal(incoming) && !isLocal(current[index])) return current;
      const next = current.slice();
      next[index] = incoming;
      return next;
    }
  }
  return [...current, incoming];
}

/**
 * The latest server page merged into what is shown: older pages already loaded
 * stay, and local messages the server does not have yet (pending or failed)
 * stay at the end, so a refetch after reconnecting never hides anything.
 */
export function mergeLatestPage(current: ChatMessage[], page: ChatMessage[]): ChatMessage[] {
  if (page.length === 0) return current.filter(isLocal);
  const oldestInPage = Math.min(...page.map((m) => m.id));
  const older = current.filter((m) => !isLocal(m) && m.id < oldestInPage);
  const stored = new Set(page.map((m) => m.clientMessageId).filter(Boolean));
  const local = current.filter((m) => isLocal(m) && !stored.has(m.clientMessageId));
  return [...older, ...page, ...local];
}

export function markFailed(current: ChatMessage[], clientMessageId: string): ChatMessage[] {
  return current.map((m) =>
    m.clientMessageId === clientMessageId && m.status === "pending" ? { ...m, status: "failed" } : m,
  );
}

/** Applies the server's answer to a send; no answer (timeout) counts as a failure. */
export function applySendResult(
  current: ChatMessage[],
  clientMessageId: string,
  ack: SendMessageAck | null,
): ChatMessage[] {
  if (ack?.ok) return upsertMessage(current, ack.message);
  return markFailed(current, clientMessageId);
}
