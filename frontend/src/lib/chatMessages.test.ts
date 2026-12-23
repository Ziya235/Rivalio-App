import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { ChatMessage } from '../api/chat'
import { applySendResult, markFailed, mergeLatestPage, upsertMessage } from './chatMessages.ts'

// F-01: messages must never disappear silently or show up twice.
const msg = (id: number, clientMessageId: string | null, status?: ChatMessage['status']): ChatMessage => ({
  id,
  conversationId: 5,
  senderId: 1,
  content: `m${id}`,
  clientMessageId,
  createdAt: new Date(1_700_000_000_000 + Math.abs(id) * 1000).toISOString(),
  updatedAt: new Date().toISOString(),
  deletedAt: null,
  sender: null,
  readByOthers: false,
  status,
})

describe('web chat message state', () => {
  it('replaces the pending copy with the stored message', () => {
    const list = [msg(1, 'a'), msg(-9, 'b', 'pending')]
    const next = upsertMessage(list, msg(2, 'b'))
    assert.deepEqual(next.map((m) => [m.id, m.status]), [[1, undefined], [2, undefined]])
  })

  it('does not duplicate when the ack and the room echo both arrive', () => {
    let list = [msg(-9, 'b', 'pending')]
    list = applySendResult(list, 'b', { ok: true, message: msg(2, 'b') })
    list = upsertMessage(list, msg(2, 'b'))
    assert.equal(list.length, 1)
    assert.equal(list[0].id, 2)
  })

  it('marks an unconfirmed message failed and keeps its text', () => {
    const list = applySendResult([msg(-9, 'b', 'pending')], 'b', null)
    assert.equal(list[0].status, 'failed')
    assert.equal(list[0].content, 'm-9')
  })

  it('a late delivery clears the failed state', () => {
    const list = upsertMessage([msg(-9, 'b', 'failed')], msg(3, 'b'))
    assert.equal(list.length, 1)
    assert.equal(list[0].status, undefined)
  })

  it('never downgrades a stored message', () => {
    const stored = [msg(3, 'b')]
    assert.deepEqual(markFailed(stored, 'b'), stored)
    assert.deepEqual(upsertMessage(stored, msg(-1, 'b', 'pending')), stored)
  })

  it('a refetch keeps older pages and unsent messages', () => {
    const current = [msg(1, 'x'), msg(2, 'y'), msg(-9, 'z', 'failed'), msg(-8, 'w', 'pending')]
    const page = [msg(2, 'y'), msg(3, 'w')]
    const next = mergeLatestPage(current, page)
    assert.deepEqual(next.map((m) => m.id), [1, 2, 3, -9])
  })
})
