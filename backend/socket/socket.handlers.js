import { createRateLimiter } from "../middlewares/rateLimitMiddleware.js";
import {
  sendMessage,
  markMessagesRead,
  assertParticipant,
  assertDirectFriendshipForConversation,
} from "../services/conversationService.js";
import {
  emitToConversation,
  emitToUser,
} from "./socket.emit.js";
import { trackConversationViewer } from "./conversationRooms.js";
import { userBriefSelect } from "../utils/helpers.js";
import { prisma } from "../config/db.js";
import { ADMIN_FORBIDDEN_MESSAGE, isAdminUser } from "../utils/roleAccess.js";

const typingState = new Map();
const typingLimiter = new Map();

const canEmitTyping = (key, intervalMs = 1500) => {
  const now = Date.now();
  const last = typingLimiter.get(key) ?? 0;
  if (now - last < intervalMs) return false;
  typingLimiter.set(key, now);
  return true;
};

/** Calls a socket.io acknowledgement if the client asked for one. */
const reply = (ack, payload) => {
  if (typeof ack === "function") ack(payload);
};

const defaultServices = { sendMessage };

/**
 * `services` exists for tests; production always uses the real conversation service.
 * Every handler tolerates a missing payload: a malformed event must not reject.
 */
export const registerSocketHandlers = (io, socket, services = defaultServices) => {
  const userId = socket.userId;

  // Admins keep the socket for notifications, but never chat.
  if (isAdminUser({ role: socket.userRole })) {
    for (const event of [
      "join_conversation",
      "send_message",
      "mark_messages_read",
      "typing_start",
      "typing_stop",
    ]) {
      socket.on(event, (payload, ack) => {
        socket.emit("error_message", {
          message: ADMIN_FORBIDDEN_MESSAGE,
          clientMessageId: payload?.clientMessageId,
        });
        reply(ack, { ok: false, error: ADMIN_FORBIDDEN_MESSAGE, status: 403 });
      });
    }
    return;
  }

  socket.on("join_conversation", async ({ conversationId } = {}, ack) => {
    try {
      const convId = Number(conversationId);
      await assertParticipant(convId, userId);
      await assertDirectFriendshipForConversation(convId, userId);

      socket.join(`conversation:${convId}`);
      trackConversationViewer(userId, convId, true);
      reply(ack, { ok: true });
    } catch (error) {
      const message = error.message || "Failed to join conversation";
      socket.emit("error_message", { message });
      reply(ack, { ok: false, error: message, status: error.status ?? 500 });
    }
  });

  socket.on("leave_conversation", ({ conversationId } = {}) => {
    const convId = Number(conversationId);
    socket.leave(`conversation:${convId}`);
    trackConversationViewer(userId, convId, false);
  });

  // The ack carries the stored message, so the sender learns the outcome even
  // when it is not in the conversation room. A retry reuses clientMessageId and
  // gets the already stored row back instead of a duplicate.
  socket.on("send_message", async ({ conversationId, content, clientMessageId } = {}, ack) => {
    try {
      const message = await services.sendMessage(userId, {
        conversationId,
        content,
        clientMessageId,
      });

      emitToConversation(Number(conversationId), "new_message", { message });
      reply(ack, { ok: true, message });
    } catch (error) {
      const message = error.message || "Failed to send message";
      socket.emit("error_message", { message, clientMessageId });
      reply(ack, {
        ok: false,
        error: message,
        status: error.status ?? 500,
        clientMessageId,
      });
    }
  });

  socket.on("mark_messages_read", async ({ conversationId, upToMessageId } = {}) => {
    try {
      const result = await markMessagesRead(
        userId,
        Number(conversationId),
        upToMessageId,
      );

      for (const notifyUserId of result.notifyUserIds) {
        emitToUser(notifyUserId, "messages_read", result);
      }
      emitToUser(userId, "chat_unread", {
        conversationId: result.conversationId,
      });
    } catch (error) {
      socket.emit("error_message", {
        message: error.message || "Failed to mark messages as read",
      });
    }
  });

  socket.on("typing_start", async ({ conversationId } = {}) => {
    const convId = Number(conversationId);
    const key = `${userId}:${convId}:start`;
    if (!canEmitTyping(key)) return;

    try {
      await assertParticipant(convId, userId);
      typingState.set(key, Date.now());

      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: userBriefSelect,
      });

      socket.to(`conversation:${convId}`).emit("typing_start", {
        conversationId: convId,
        user,
      });
    } catch {
      // ignore typing errors
    }
  });

  socket.on("typing_stop", async ({ conversationId } = {}) => {
    const convId = Number(conversationId);
    const key = `${userId}:${convId}:stop`;
    if (!canEmitTyping(key, 500)) return;

    try {
      await assertParticipant(convId, userId);
      socket.to(`conversation:${convId}`).emit("typing_stop", {
        conversationId: convId,
        userId,
      });
    } catch {
      // ignore typing errors
    }
  });
};
