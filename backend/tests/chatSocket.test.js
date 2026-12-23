import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { describe, it } from "node:test";

import { createConnectionHandler } from "../socket/socket.server.js";
import { registerSocketHandlers } from "../socket/socket.handlers.js";

// F-01: chat messages sent right after (re)connecting were dropped because the
// listeners were attached only after an awaited database write.

function fakeSocket({ userId = 10, role = "USER" } = {}) {
  const socket = new EventEmitter();
  socket.id = `s-${Math.random().toString(36).slice(2)}`;
  socket.userId = userId;
  socket.userRole = role;
  socket.connected = true;
  socket.rooms = new Set();
  socket.join = (room) => socket.rooms.add(room);
  socket.leave = (room) => socket.rooms.delete(room);
  socket.to = () => ({ emit: () => undefined });
  socket.sent = [];
  const emit = socket.emit.bind(socket);
  socket.emit = (event, ...args) => {
    socket.sent.push({ event, payload: args[0] });
    return emit(event, ...args);
  };
  return socket;
}

const fakeIo = () => ({ emitted: [], emit(event, payload) { this.emitted.push({ event, payload }); } });

/** A lastSeen write that only finishes when the test says so (a slow database). */
function deferredWrite() {
  let release;
  let fail;
  const calls = [];
  const promise = new Promise((resolve, reject) => {
    release = resolve;
    fail = reject;
  });
  return {
    calls,
    update: (userId, at) => {
      calls.push({ userId, at });
      return promise;
    },
    release: () => release(),
    fail: (error) => fail(error),
  };
}

function storedMessage(payload, senderId, id = 1) {
  return {
    id,
    conversationId: Number(payload.conversationId),
    senderId,
    content: payload.content,
    clientMessageId: payload.clientMessageId,
    createdAt: new Date().toISOString(),
  };
}

const sendWithAck = (socket, payload) =>
  new Promise((resolve) => socket.emit("send_message", payload, resolve));

describe("socket connection lifecycle (F-01)", () => {
  it("attaches chat listeners before the lastSeen write finishes", async () => {
    const write = deferredWrite();
    const sent = [];
    const services = {
      sendMessage: async (senderId, payload) => {
        sent.push(payload);
        return storedMessage(payload, senderId);
      },
    };
    const socket = fakeSocket();
    const handler = createConnectionHandler(fakeIo(), {
      updateLastSeen: write.update,
      registerHandlers: (io, s) => registerSocketHandlers(io, s, services),
    });

    const connecting = handler(socket);
    // The write is still pending, exactly like a slow database.
    assert.equal(write.calls.length, 1);
    assert.ok(socket.listenerCount("send_message") > 0);
    assert.ok(socket.listenerCount("join_conversation") > 0);
    assert.ok(socket.listenerCount("disconnect") > 0);

    // A message flushed from the client's offline buffer right after the handshake.
    const ack = await sendWithAck(socket, {
      conversationId: 5,
      content: "salam",
      clientMessageId: "m-1",
    });
    assert.equal(ack.ok, true);
    assert.equal(ack.message.clientMessageId, "m-1");
    assert.equal(sent.length, 1);

    write.release();
    await connecting;
  });

  it("keeps the socket usable when the lastSeen write fails", async () => {
    const write = deferredWrite();
    const io = fakeIo();
    const socket = fakeSocket();
    const handler = createConnectionHandler(io, {
      updateLastSeen: write.update,
      registerHandlers: (ioArg, s) =>
        registerSocketHandlers(ioArg, s, {
          sendMessage: async (senderId, payload) => storedMessage(payload, senderId),
        }),
    });

    const connecting = handler(socket);
    write.fail(new Error("database unavailable"));
    await assert.doesNotReject(connecting);

    const ack = await sendWithAck(socket, { conversationId: 5, content: "x", clientMessageId: "m-2" });
    assert.equal(ack.ok, true);
    // Presence is still announced.
    assert.ok(io.emitted.some((e) => e.event === "user_presence_changed" && e.payload.online));
  });

  it("does not announce online after the socket already left", async () => {
    const write = deferredWrite();
    const io = fakeIo();
    const socket = fakeSocket();
    const connecting = createConnectionHandler(io, {
      updateLastSeen: write.update,
      registerHandlers: () => undefined,
    })(socket);
    socket.connected = false;
    write.release();
    await connecting;
    assert.equal(io.emitted.filter((e) => e.payload?.online === true).length, 0);
  });
});

describe("send_message acknowledgement (F-01)", () => {
  it("acks a failure with the clientMessageId and still emits error_message", async () => {
    const socket = fakeSocket();
    const error = Object.assign(new Error("You must be friends to perform this action"), { status: 403 });
    registerSocketHandlers(fakeIo(), socket, {
      sendMessage: async () => {
        throw error;
      },
    });

    const ack = await sendWithAck(socket, { conversationId: 5, content: "x", clientMessageId: "m-3" });
    assert.deepEqual(ack, {
      ok: false,
      error: error.message,
      status: 403,
      clientMessageId: "m-3",
    });
    assert.ok(
      socket.sent.some((e) => e.event === "error_message" && e.payload.clientMessageId === "m-3"),
    );
  });

  it("still works for clients that send no ack callback", async () => {
    const socket = fakeSocket();
    let calls = 0;
    registerSocketHandlers(fakeIo(), socket, {
      sendMessage: async (senderId, payload) => {
        calls += 1;
        return storedMessage(payload, senderId);
      },
    });
    socket.emit("send_message", { conversationId: 5, content: "x", clientMessageId: "m-4" });
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(calls, 1);
  });

  it("answers a payload-less event instead of rejecting", async () => {
    const socket = fakeSocket();
    registerSocketHandlers(fakeIo(), socket, {
      sendMessage: async () => {
        throw Object.assign(new Error("Message content is required"), { status: 400 });
      },
    });
    const ack = await new Promise((resolve) => socket.emit("send_message", undefined, resolve));
    assert.equal(ack.ok, false);
    assert.equal(ack.status, 400);
  });

  it("refuses admins with an ack, without calling the service", async () => {
    const socket = fakeSocket({ userId: 1, role: "ADMIN" });
    let calls = 0;
    registerSocketHandlers(fakeIo(), socket, {
      sendMessage: async () => {
        calls += 1;
      },
    });
    const ack = await sendWithAck(socket, { conversationId: 5, content: "x", clientMessageId: "m-5" });
    assert.equal(ack.ok, false);
    assert.equal(ack.status, 403);
    assert.equal(calls, 0);
  });
});
