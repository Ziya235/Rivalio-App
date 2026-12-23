import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { ChatMessage } from '../src/types/chat'
import { addPending, applySendResult, markFailed, mergeMessages } from '../src/utils/chatMessages.ts'

// F-01 (mobile list is newest first).
const msg = (id: number, clientMessageId: string | null, local: Partial<ChatMessage> = {}): ChatMessage => ({
  id,
  conversationId: 5,
  senderId: 1,
  content: `m${id}`,
  clientMessageId,
  createdAt: new Date(1_700_000_000_000 + Math.abs(id) * 1000).toISOString(),
  deletedAt: null,
  sender: null,
  readByOthers: false,
  ...local,
})

describe('mobile chat message state', () => {
  it('shows a new message as pending on top', () => {
    const list = addPending([msg(1, 'a')], msg(-9, 'b'))
    assert.equal(list[0].clientMessageId, 'b')
    assert.equal(list[0].pending, true)
  })

  it('ack + room echo give one stored message', () => {
    let list = addPending([msg(1, 'a')], msg(-9, 'b'))
    list = applySendResult(list, 'b', { ok: true, message: msg(2, 'b') })
    list = mergeMessages(list, [msg(2, 'b')])
    assert.deepEqual(list.map((m) => m.id), [2, 1])
    assert.equal(list[0].pending, undefined)
  })

  it('no answer in time marks it failed, keeping the text', () => {
    const list = applySendResult(addPending([], msg(-9, 'b')), 'b', null)
    assert.equal(list[0].failed, true)
    assert.equal(list[0].pending, false)
    assert.equal(list[0].content, 'm-9')
  })

  it('a server rejection marks it failed', () => {
    const list = applySendResult(addPending([], msg(-9, 'b')), 'b', { ok: false, error: 'x', status: 403 })
    assert.equal(list[0].failed, true)
  })

  it('a retry turns the failed copy back to pending without duplicating it', () => {
    const failed = markFailed(addPending([], msg(-9, 'b')), 'b')
    const retried = addPending(failed, { ...failed[0], id: -10 })
    assert.equal(retried.length, 1)
    assert.equal(retried[0].pending, true)
    assert.equal(retried[0].failed, false)
  })

  it('a refetch after reconnecting replaces a failed copy the server did get', () => {
    const failed = markFailed(addPending([msg(1, 'a')], msg(-9, 'b')), 'b')
    const list = mergeMessages(failed, [msg(1, 'a'), msg(2, 'b')])
    assert.deepEqual(list.map((m) => [m.id, Boolean(m.failed)]), [[2, false], [1, false]])
  })

  it('a refetch keeps messages the server does not have yet', () => {
    const pending = addPending([msg(1, 'a')], msg(-9, 'b'))
    const list = mergeMessages(pending, [msg(1, 'a')])
    assert.deepEqual(list.map((m) => m.id), [-9, 1])
  })
})
