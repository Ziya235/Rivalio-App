import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { getStateFromPath } from '@react-navigation/core'
import { linkingConfig } from '../src/navigation/linkingConfig.ts'

// F-03: a screen opened from a link must sit on top of the tabs (back button + tab bar).
type State = { routes: { name: string; params?: Record<string, unknown>; state?: State }[] }
const open = (mode: 'guest' | 'user' | 'admin', path: string) =>
  getStateFromPath(path, linkingConfig(mode) as never) as unknown as State

describe('deep links', () => {
  it('a league link opens over the user tabs', () => {
    const state = open('user', 'league/12')
    assert.deepEqual(state.routes.map((r) => r.name), ['UserTabs', 'LeagueDetail'])
    assert.deepEqual(state.routes[1].params, { leagueId: 12 })
  })

  it('works for every shareable user screen', () => {
    for (const [path, screen] of [
      ['championship/4', 'ChampionshipDetail'],
      ['match/league/88', 'MatchDetail'],
      ['team/7', 'TeamDetail'],
      ['player/31', 'PlayerProfile'],
      ['chat/19', 'ChatThread'],
    ]) {
      assert.deepEqual(open('user', path).routes.map((r) => r.name), ['UserTabs', screen], path)
    }
  })

  it('the football hub opens inside the sports tab (tab bar visible), over the sports list', () => {
    const root = open('user', 'sports/football')
    assert.deepEqual(root.routes.map((r) => r.name), ['UserTabs'])
    const tabs = root.routes[0].state!
    assert.deepEqual(tabs.routes.map((r) => r.name), ['Sports'])
    assert.deepEqual(tabs.routes[0].state!.routes.map((r) => r.name), ['SportsHome', 'Football'])
  })

  it('the sports list link is the sports tab root', () => {
    const sports = open('user', 'sports').routes[0].state!.routes[0]
    assert.equal(sports.name, 'Sports')
    assert.deepEqual(sports.state!.routes.map((r) => r.name), ['SportsHome'])
  })

  it('a tab link stays a single tab route', () => {
    assert.deepEqual(open('user', 'notifications').routes.map((r) => r.name), ['UserTabs'])
  })

  it('admins land on their management screen over the admin tabs', () => {
    assert.deepEqual(open('admin', 'league/12').routes.map((r) => r.name), ['AdminTabs', 'AdminLeagueDetail'])
  })

  it('guests only resolve public screens', () => {
    assert.deepEqual(open('guest', 'login').routes.map((r) => r.name), ['Landing', 'Login'])
    assert.equal(open('guest', 'league/12'), undefined)
  })
})
