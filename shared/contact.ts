export interface ContactPayload { name: string; email: string; message: string; website?: string }
export const contactLimits = { name: 100, email: 254, message: 2000, bytes: 12_288 } as const
const allowedKeys = new Set(['name', 'email', 'message', 'website'])

export function validatedContact(raw: unknown): ContactPayload | null {
  if (!raw || Array.isArray(raw) || typeof raw !== 'object') return null
  const input = raw as Record<string, unknown>
  if (Object.keys(input).some(key => !allowedKeys.has(key))) return null
  if (input.website !== undefined && input.website !== '') return null
  if (typeof input.name !== 'string' || typeof input.email !== 'string' || typeof input.message !== 'string') return null
  const name = input.name.trim()
  const email = input.email.trim()
  const message = input.message.replace(/\r\n?/g, '\n').trim()
  if (!name || name.length > contactLimits.name || /[\u0000-\u001f\u007f]/u.test(name)) return null
  if (email.length > contactLimits.email || !/^[^\s@<>\u0000-\u001f\u007f]+@[^\s@<>\u0000-\u001f\u007f]+\.[^\s@<>\u0000-\u001f\u007f]+$/u.test(email)) return null
  if (!message || message.length > contactLimits.message || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(message)) return null
  return { name, email, message }
}

