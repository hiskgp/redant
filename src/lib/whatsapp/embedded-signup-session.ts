/**
 * Normalize WhatsApp Embedded Signup session account identifiers.
 *
 * Embedded Signup v5 returns messaging_account_ids; v4 and earlier return
 * waba_id. RedANT currently stores one WABA per connected account, so we
 * deliberately reject ambiguous multi-account sessions instead of choosing
 * an arbitrary account and subscribing the wrong webhook.
 */
export type EmbeddedSignupWabaResolution =
  | { status: 'ready'; wabaId: string }
  | { status: 'missing' }
  | { status: 'ambiguous' }

export function resolveEmbeddedSignupWabaId(data: {
  waba_id?: unknown
  messaging_account_ids?: unknown
}): EmbeddedSignupWabaResolution {
  if (Array.isArray(data.messaging_account_ids)) {
    const ids = [...new Set(data.messaging_account_ids.filter(
      (id): id is string => typeof id === 'string' && /^\\d+$/.test(id),
    ))]

    if (ids.length > 1) return { status: 'ambiguous' }
    if (ids.length === 1) return { status: 'ready', wabaId: ids[0] }
  }

  if (typeof data.waba_id === 'string' && /^\\d+$/.test(data.waba_id)) {
    return { status: 'ready', wabaId: data.waba_id }
  }

  return { status: 'missing' }
}
