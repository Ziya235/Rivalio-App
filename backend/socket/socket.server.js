import { Server } from "socket.io";
import { authenticateSocket } from "./socket.auth.js";
import { registerSocketHandlers } from "./socket.handlers.js";
import { addConnection, removeConnection } from "./presence.js";
import { clearUserFromConversationRooms } from "./conversationRooms.js";
import { setIo } from "./socket.emit.js";
import { prisma } from "../config/db.js";

const touchLastSeen = (userId, lastSeenAt) =>
  prisma.user.update({
    where: { id: userId },
    data: { lastSeenAt },
  });

/**
 * Builds the per-connection handler. Every listener is attached synchronously,
 * before the first await: socket.io-client flushes events it buffered while
 * offline right after the handshake, and anything that arrives before a
 * listener exists is dropped without an error (chat messages were lost that way).
 */
export const createConnectionHandler = (
  io,
  { registerHandlers = registerSocketHandlers, updateLastSeen = touchLastSeen } = {},
) =>
  async (socket) => {
    const userId = socket.userId;
    socket.join(`user:${userId}`);
    addConnection(userId, socket.id);

    registerHandlers(io, socket);

    socket.on("disconnect", async () => {
      const remaining = removeConnection(userId, socket.id);
      clearUserFromConversationRooms(userId);

      if (remaining === 0) {
        const lastSeenAt = new Date();
        try {
          await updateLastSeen(userId, lastSeenAt);
        } catch (error) {
          console.log("Error updating lastSeenAt on disconnect:", error);
        }

        io.emit("user_presence_changed", {
          userId,
          online: false,
          lastSeenAt,
        });
      }
    });

    const connectedAt = new Date();
    try {
      await updateLastSeen(userId, connectedAt);
    } catch (error) {
      // Presence is best effort; a slow or failing write must not break the socket.
      console.log("Error updating lastSeenAt on connect:", error);
    }

    // Gone during the write: the disconnect handler already announced "offline".
    if (!socket.connected) return;

    io.emit("user_presence_changed", {
      userId,
      online: true,
      lastSeenAt: connectedAt,
    });
  };

export const initSocketServer = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: true,
      credentials: true,
    },
  });

  setIo(io);
  io.use(authenticateSocket);

  io.on("connection", createConnectionHandler(io));

  return io;
};

export { isUserOnline } from "./presence.js";
export { emitToUser, emitToConversation } from "./socket.emit.js";
export { isUserInConversationRoom } from "./conversationRooms.js";
