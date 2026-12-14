import { describe, expect, it } from 'vitest'
import { resolveEmbeddedSignupWabaId } from './embedded-signup-session'

describe('resolveEmbeddedSignupWabaId', () => {
  it('reads the v5 messaging_account_ids payload', () => {
    expect(resolveEmbeddedSignupWabaId({ messaging_account_ids: ['123456789'] }))
      .toEqual({ status: 'ready', wabaId: '123456789' })
  })

  it('supports the v4 and earlier waba_id payload', () => {
    expect(resolveEmbeddedSignupWabaId({ waba_id: '987654321' }))
      .toEqual({ status: 'ready', wabaId: '987654321' })
  })

  it('prefers the v5 field when both payload shapes are present', () => {
    expect(resolveEmbeddedSignupWabaId({
      waba_id: '111',
      messaging_account_ids: ['222'],
    })).toEqual({ status: 'ready', wabaId: '222' })
  })

  it('rejects multiple account IDs rather than selecting one arbitrarily', () => {
    expect(resolveEmbeddedSignupWabaId({
      messaging_account_ids: ['111', '222'],
    })).toEqual({ status: 'ambiguous' })
  })

  it('ignores malformed IDs', () => {
    expect(resolveEmbeddedSignupWabaId({
      messaging_account_ids: ['not-an-id'],
      waba_id: 'invalid',
    })).toEqual({ status: 'missing' })
  })
})
