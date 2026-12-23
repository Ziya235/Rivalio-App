import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { START_WATCH_LEAD_MS, START_WATCH_WINDOW_MS, startWatchDelay } from '../src/utils/matchStartWatch.ts'

// F-11: an open match page notices kick-off without polling all day.
const kickoff = Date.parse('2026-12-22T18:00:00Z')
const at = (offsetMs: number) => kickoff + offsetMs
const scheduled = { status: 'SCHEDULED', scheduledAt: new Date(kickoff).toISOString() }

describe('startWatchDelay', () => {
  it('waits until shortly before kick-off', () => {
    assert.equal(startWatchDelay(scheduled, at(-60 * 60_000)), 60 * 60_000 - START_WATCH_LEAD_MS)
  })
  it('watches around and after kick-off', () => {
    assert.equal(startWatchDelay(scheduled, at(-START_WATCH_LEAD_MS)), 0)
    assert.equal(startWatchDelay(scheduled, at(30 * 60_000)), 0)
  })
  it('stops after the window', () => {
    assert.equal(startWatchDelay(scheduled, at(START_WATCH_WINDOW_MS)), null)
  })
  it('ignores live, finished and unscheduled matches', () => {
    assert.equal(startWatchDelay({ ...scheduled, status: 'LIVE' }, at(0)), null)
    assert.equal(startWatchDelay({ ...scheduled, status: 'FINISHED' }, at(0)), null)
    assert.equal(startWatchDelay({ status: 'SCHEDULED', scheduledAt: null }, at(0)), null)
    assert.equal(startWatchDelay(null, at(0)), null)
  })
})
