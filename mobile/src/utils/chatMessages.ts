import type { ChatMessage } from "../types/chat";

/** What the backend's send_message acknowledgement carries (socket.handlers.js). */
export type SendMessageAck =
  | { ok: true; message: ChatMessage }
  | { ok: false; error: string; status?: number; clientMessageId?: string };

/** How long the sender waits for the server to confirm a message. */
export const SEND_ACK_TIMEOUT_MS = 10_000;

export function newClientId(): string {
  return `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

const isLocal = (m: ChatMessage) => Boolean(m.pending || m.failed);

/**
 * Newest-first merge with de-duplication by id and clientMessageId. A stored
 * message replaces the local pending or failed copy with the same
 * clientMessageId: a message the server got after all stops looking failed.
 */
export function mergeMessages(current: ChatMessage[], incoming: ChatMessage[]): ChatMessage[] {
  const stored = new Set<string>();
  incoming.forEach((m) => {
    if (!isLocal(m) && m.clientMessageId) stored.add(m.clientMessageId);
  });
  const kept = current.filter((m) => !(isLocal(m) && m.clientMessageId && stored.has(m.clientMessageId)));
  const seen = new Set(kept.filter((m) => !isLocal(m)).map((m) => m.id));
  const keptClientIds = new Set(kept.filter(isLocal).map((m) => m.clientMessageId));
  const fresh = incoming.filter((m) => (isLocal(m) ? !keptClientIds.has(m.clientMessageId) : !seen.has(m.id)));
  const merged = [...kept, ...fresh];
  return merged.sort((a, b) => {
    if (isLocal(a) !== isLocal(b)) return isLocal(a) ? -1 : 1;
    return b.id - a.id || Date.parse(b.createdAt) - Date.parse(a.createdAt);
  });
}

/** Puts a local message (new, or a retry of a failed one) at the top as pending. */
export function addPending(current: ChatMessage[], message: ChatMessage): ChatMessage[] {
  const pending = { ...message, pending: true, failed: false };
  return mergeMessages(
    current.filter((m) => !(isLocal(m) && m.clientMessageId === message.clientMessageId)),
    [pending],
  );
}

/** Marks a still-unconfirmed local message as failed (it keeps its text for a retry). */
export function markFailed(current: ChatMessage[], clientMessageId: string): ChatMessage[] {
  return current.map((m) =>
    m.clientMessageId === clientMessageId && m.pending ? { ...m, pending: false, failed: true } : m,
  );
}

/** Applies the server's answer to a send; a timeout counts as a failure. */
export function applySendResult(
  current: ChatMessage[],
  clientMessageId: string,
  ack: SendMessageAck | null,
): ChatMessage[] {
  if (ack?.ok) return mergeMessages(current, [ack.message]);
  return markFailed(current, clientMessageId);
}
