import { useEffect, useRef, useState, type FormEvent } from 'react'
import { validatedContact, contactLimits } from '../../shared/contact'
import { profile } from '../data/portfolio'
import { copyText } from '../lib/clipboard'
import { Icon } from './Icon'
import { SectionHeading } from './Projects'

type Props = { message: string; setMessage: (value: string) => void }
type Notice = { kind: 'error' | 'success'; text: string } | null

export function Contact({ message, setMessage }: Props) {
  const [copyState, setCopyState] = useState('Copy')
  const [pending, setPending] = useState(false)
  const [notice, setNotice] = useState<Notice>(null)
  const [draft, setDraft] = useState('')
  const [hosted, setHosted] = useState<ReturnType<typeof validatedContact>>(null)
  const sending = useRef(false)
  const lastRequest = useRef({ payload: '', key: '' })
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(copyTimer.current), [])
  async function copyAddress() {
    setCopyState(await copyText(profile.email) ? 'Copied' : 'Select address to copy')
    clearTimeout(copyTimer.current)
    copyTimer.current = setTimeout(() => setCopyState('Copy'), 3000)
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending.current) return
    const form = event.currentTarget
    const entries = Object.fromEntries(new FormData(form))
    const contact = validatedContact(entries)
    if (!contact) { setNotice({ kind: 'error', text: 'Enter your name, a valid email address, and a message.' }); return }
    setDraft(contact.message + '\n\n' + contact.name + '\n' + contact.email)
    const payload = JSON.stringify(entries)
    if (lastRequest.current.payload !== payload) {
      lastRequest.current = { payload, key: Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('') }
    }
    setHosted(null)
    sending.current = true
    setPending(true); setNotice(null)
    const abort = new AbortController()
    const timer = setTimeout(() => abort.abort(), 16000)
    try {
      const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': lastRequest.current.key }, body: payload, signal: abort.signal })
      if (response.status === 429) {
        const retry = Number(response.headers.get('Retry-After'))
        setNotice({ kind: 'error', text: retry > 0 ? 'Too many requests. Try again in ' + retry + ' seconds.' : 'Too many requests. Please try again later.' })
        return
      }
      if (response.status === 400) { setNotice({ kind: 'error', text: 'Please check your details and try again.' }); return }
      const result = await response.json()
      if (response.status === 503 && result.hostedRetry === true) {
        setHosted(contact)
        setNotice({kind:'error', text:'Delivery could not be confirmed. Continue with FormSubmit to send your message, or use your email app.'})
        return
      }
      if (response.status === 202 && result.status === 'activation_pending') {
        setNotice({ kind: 'error', text: 'The portfolio inbox is awaiting activation. You can send this message directly using the links below.' })
        return
      }
      if (response.status === 503 && result.error === 'CONTACT_NOT_CONFIGURED') {
        setNotice({ kind: 'error', text: 'Automatic delivery is unavailable. Open your message in Gmail or your email app to send it directly.' })
        return
      }
      if (!response.ok || result.status !== 'accepted') throw new Error('Delivery unavailable')
      setNotice({ kind: 'success', text: 'Your message was accepted for delivery. Thank you for getting in touch.' })
      form.reset(); setMessage(''); lastRequest.current = { payload: '', key: '' }
    } catch {
      setNotice({ kind: 'error', text: 'Delivery could not be confirmed. Your message is still here. Retry or email me directly.' })
    } finally { clearTimeout(timer); sending.current = false; setPending(false) }
  }
  return <section id="contact" tabIndex={-1} className="section contact-section" aria-labelledby="contact-title"><div className="shell contact-grid">
    <div><SectionHeading title="Get in touch" label="Contact" id="contact-title" icon="mail"/>
      <p className="contact-lead">Have an SDE internship or software developer role in mind? I’d love to hear about the team and what you’re building.</p>
      <div className="email-row"><a href={'mailto:' + profile.email}><Icon name="mail" size={16}/>{profile.email}</a><button type="button" className="copy-button" onClick={copyAddress}><Icon name={copyState === 'Copied' ? 'check' : 'copy'} size={15}/><span aria-live="polite">{copyState}</span></button></div>
    </div>
    <form className="contact-form" onSubmit={submit} aria-busy={pending} onInput={() => setNotice(null)}>
      <fieldset disabled={pending}><div className="form-pair"><label>Name<input name="name" autoComplete="name" required maxLength={contactLimits.name}/></label><label>Email<input name="email" type="email" autoComplete="email" required maxLength={contactLimits.email}/></label></div>
      <label>Message<textarea id="contact-message" name="message" rows={4} required maxLength={contactLimits.message} value={message} onChange={event => setMessage(event.target.value)}/></label>
      <div className="honey" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
      <button type="submit" className="button primary" disabled={pending}><Icon name={pending ? 'clock' : 'mail'} size={16}/>{pending ? 'Sending…' : 'Send message'}</button></fieldset>
      {notice && <div className="form-feedback" role={notice.kind === 'error' ? 'alert' : 'status'}><p>{notice.text}</p>{notice.kind === 'error' && <div className="actions">
        <a href={'https://mail.google.com/mail/?' + new URLSearchParams({ view: 'cm', fs: '1', to: profile.email, su: 'Software development enquiry', body: draft || message })} target="_blank" rel="noreferrer"><Icon name="mail" size={14}/>Open in Gmail</a>
        <a href={'mailto:' + profile.email + '?subject=Software%20development%20enquiry&body=' + encodeURIComponent(draft || message)}><Icon name="external" size={14}/>Open email app</a>
      </div>}</div>}
    </form>
    {hosted && notice?.kind === 'error' && <form className="contact-form" method="POST" action={'https://formsubmit.co/' + profile.email}>
      <input type="hidden" name="name" value={hosted.name}/>
      <input type="hidden" name="email" value={hosted.email}/>
      <input type="hidden" name="message" value={hosted.message}/>
      <input type="hidden" name="_subject" value="Suraj Bhandare portfolio enquiry"/>
      <button className="button primary" type="submit">Continue with FormSubmit <Icon name="external" size={14}/></button>
    </form>}
  </div></section>
}

