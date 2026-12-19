import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { endpoint, HttpError, json } from './http'

function sign(payload: string): string {
  const key = process.env.SESSION_SECRET
  if (!key) throw new Error('Missing signing key')
  return createHmac('sha256', key).update(payload).digest('base64url')
}

export const handler = endpoint(() => {
  const payload = `${Date.now()}.${randomBytes(16).toString('hex')}`
  return json({ token: `${payload}.${sign(payload)}` })
})

export function checkSession(token: string, now: number) {
  if (typeof token !== 'string' || !/^\d{13}\.[0-9a-f]{32}\.[\w-]{43}$/.test(token)) {
    throw new HttpError(401, 'invalid_token')
  }
  const [started, nonce, signature] = token.split('.')
  if (!timingSafeEqual(Buffer.from(signature), Buffer.from(sign(`${started}.${nonce}`)))) {
    throw new HttpError(401, 'invalid_token')
  }
  const elapsed = now - Number(started)
  if (elapsed < 60_000) throw new HttpError(400, 'too_early')
  if (elapsed > 1_800_000) throw new HttpError(401, 'expired')
  return { elapsed, nonce }
}
