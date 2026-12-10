import type { IncomingMessage, ServerResponse } from 'node:http'
import { createHash } from 'node:crypto'
import { contactLimits, validatedContact, type ContactPayload } from '../shared/contact.js'
import { profile } from '../src/data/portfolio.js'

export interface ContactServices {
  take: (client: string) => Promise<{ allowed: boolean; retryAfter: number }>
  deliver: (data: ContactPayload, key: string) => Promise<void | 'activation_pending'>
}
type Incoming = IncomingMessage & { body?: unknown }
class ContactSetupError extends Error {}
class RelayError extends Error {}
const LIMIT = 5
const WINDOW = 600
const digest = (input: string) => createHash('sha256').update(input).digest('hex')
const windowScript = 'local n=redis.call("INCR",KEYS[1]); if n==1 then redis.call("EXPIRE",KEYS[1],ARGV[1]) end; return {n,redis.call("TTL",KEYS[1])}'

export function productionServices(env: NodeJS.ProcessEnv, transport: typeof fetch = fetch): ContactServices {
  const relay = env.CONTACT_PROVIDER === 'formsubmit'
  const windows = new Map<string, { count: number; end: number }>()
  const deliveries = new Map<string, { end: number; result: Promise<void | 'activation_pending'> }>()
  const origin = env.SITE_URL || (env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + env.VERCEL_PROJECT_PRODUCTION_URL : '')
  function expire<T extends { end: number }>(entries: Map<string,T>, now: number) {
    for (const [key, entry] of entries) if (entry.end <= now) entries.delete(key)
  }
  async function sendRelay(data: ContactPayload): Promise<void | 'activation_pending'> {
    if (!origin) throw new ContactSetupError('The public site URL is missing')
    const response = await transport('https://formsubmit.co/ajax/' + profile.email, {
      method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json', Referer: origin + '/', Origin: new URL(origin).origin },
      body: JSON.stringify({ name: data.name, email: data.email, message: data.message, _subject: 'Suraj Bhandare portfolio enquiry', _url: origin + '/' }),
      signal: AbortSignal.timeout(9000),
    })
    if (!response.ok) throw new Error('Email relay unavailable')
    const receipt = await response.json()
    if (typeof receipt.message === 'string' && /activat|confirm your email/i.test(receipt.message)) return 'activation_pending'
    if (receipt.success !== true && receipt.success !== 'true') throw new Error('Email relay rejected the message')
  }
  return {
    async take(client) {
      const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token, CONTACT_FROM_EMAIL: sender, RESEND_API_KEY: mailKey } = env
      if (relay && !url && !token) {
        const now = Date.now()
        expire(windows, now)
        const id = digest(client)
        const bucket = windows.get(id) ?? { count: 0, end: now + WINDOW * 1000 }
        if (windows.size >= 2048 && !windows.has(id)) return { allowed: false, retryAfter: WINDOW }
        bucket.count++
        windows.set(id, bucket)
        return { allowed: bucket.count <= LIMIT, retryAfter: Math.max(1, Math.ceil((bucket.end - now) / 1000)) }
      }
      if (!url || !token || (!relay && (!sender || !mailKey))) throw new ContactSetupError('Contact service is unconfigured')
      const response = await transport(url, { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify(['EVAL', windowScript, 1, 'portfolio:contact:' + digest(client), WINDOW]), signal: AbortSignal.timeout(5000) })
      if (!response.ok) throw new Error('Rate limiter unavailable')
      const result = (await response.json()).result
      if (!Array.isArray(result) || result.length !== 2 || !result.every(Number.isInteger) || result[0] < 1 || result[1] < 0) throw new Error('Invalid rate limit response')
      return { allowed: result[0] <= LIMIT, retryAfter: Math.max(1, result[1]) }
    },
    async deliver(data, key) {
      if (relay) {
        const now = Date.now()
        expire(deliveries, now)
        const existing = deliveries.get(key)
        if (existing) return existing.result
        if (deliveries.size >= 2048) throw new Error('Contact service busy')
        const result = sendRelay(data).catch(error => {
          deliveries.delete(key)
          if (error instanceof ContactSetupError) throw error
          throw new RelayError('Hosted submission available')
        })
        deliveries.set(key, { end: now + WINDOW * 1000, result })
        return result
      }
      const response = await transport('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json', 'Idempotency-Key': key },
        body: JSON.stringify({ from: env.CONTACT_FROM_EMAIL, to: [profile.email], reply_to: data.email, subject: 'Software development enquiry from ' + data.name, text: data.message + '\n\n' + data.name + '\n' + data.email }), signal: AbortSignal.timeout(8000) })
      if (!response.ok || typeof (await response.json()).id !== 'string') throw new Error('Mail delivery unavailable')
    },
  }
}

async function readBody(req: Incoming): Promise<unknown> {
  if (Number(req.headers['content-length']) > contactLimits.bytes) throw new Error('Payload too large')
  if (req.body !== undefined) {
    const text = typeof req.body === 'string' ? req.body : Buffer.isBuffer(req.body) ? req.body.toString('utf8') : JSON.stringify(req.body)
    if (Buffer.byteLength(text) > contactLimits.bytes) throw new Error('Payload too large')
    return JSON.parse(text)
  }
  const chunks: Buffer[] = []
  let length = 0
  for await (const part of req) {
    const buffer = Buffer.from(part)
    length += buffer.length
    if (length > contactLimits.bytes) throw new Error('Payload too large')
    chunks.push(buffer)
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}

export function createContactHandler(services: ContactServices, platform: 'vercel' | 'local' = 'local') {
  return async (req: Incoming, res: ServerResponse) => {
    function reply(status: number, body: Record<string, unknown>) {
      res.statusCode = status
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.setHeader('X-Content-Type-Options', 'nosniff')
      res.setHeader('Cache-Control', 'no-store')
      res.end(JSON.stringify(body))
    }
    if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return reply(405, { error: 'METHOD_NOT_ALLOWED' }) }
    if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') return reply(400, { error: 'JSON_REQUIRED' })
    let data: ContactPayload | null
    try { data = validatedContact(await readBody(req)) } catch { return reply(400, { error: 'INVALID_JSON_OR_SIZE' }) }
    if (!data) return reply(400, { error: 'INVALID_PAYLOAD' })
    const requestKey = req.headers['idempotency-key']
    if (requestKey !== undefined && (typeof requestKey !== 'string' || !/^[a-z0-9-]{8,80}$/i.test(requestKey))) return reply(400, { error: 'INVALID_REQUEST_KEY' })
    const forwarded = req.headers['x-vercel-forwarded-for']
    const client = platform === 'vercel' && typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : req.socket.remoteAddress
    try {
      const limit = await services.take(client || 'unknown')
      if (!limit.allowed) { res.setHeader('Retry-After', limit.retryAfter); return reply(429, { error: 'RATE_LIMITED', retryAfterSeconds: limit.retryAfter }) }
      // A retry after a timeout reuses a provider idempotency key. User content is sent as plain text.
      const key = 'portfolio/' + digest(JSON.stringify([requestKey ?? '', data]))
      const delivery = await services.deliver(data, key)
      if (delivery === 'activation_pending') return reply(202, { status: 'activation_pending' })
      return reply(200, { ok: true, status: 'accepted' })
    } catch (error) {
      return reply(503, { error: error instanceof ContactSetupError ? 'CONTACT_NOT_CONFIGURED' : 'CONTACT_UNAVAILABLE', hostedRetry: error instanceof RelayError })
    }
  }
}

