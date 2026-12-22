import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { accessRole, canUsePlayerFeatures, routeDecision } from './access.ts'

describe('accessRole', () => {
  it('maps the signed-in user to a role', () => {
    assert.equal(accessRole(null), 'guest')
    assert.equal(accessRole(undefined), 'guest')
    assert.equal(accessRole({ role: 'USER' }), 'user')
    assert.equal(accessRole({ role: 'ADMIN' }), 'admin')
  })
})

describe('routeDecision', () => {
  // Main, Sport, FAQ, About, Login, Register
  it('lets everyone open public pages', () => {
    for (const role of ['guest', 'user', 'admin'] as const) {
      assert.equal(routeDecision('public', role), 'allow')
    }
  })

  // Leagues, teams, challenges, chat, other profiles
  it('sends guests to login and refuses admins on player pages', () => {
    assert.equal(routeDecision('player', 'guest'), 'login')
    assert.equal(routeDecision('player', 'user'), 'allow')
    assert.equal(routeDecision('player', 'admin'), 'deny')
  })

  // Own profile
  it('opens the own profile to users and admins, not guests', () => {
    assert.equal(routeDecision('account', 'guest'), 'login')
    assert.equal(routeDecision('account', 'user'), 'allow')
    assert.equal(routeDecision('account', 'admin'), 'allow')
  })
})

describe('canUsePlayerFeatures', () => {
  it('is true only for normal users', () => {
    assert.equal(canUsePlayerFeatures('user'), true)
    assert.equal(canUsePlayerFeatures('admin'), false)
    assert.equal(canUsePlayerFeatures('guest'), false)
  })
})
