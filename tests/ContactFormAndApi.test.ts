import { createElement, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Readable } from 'node:stream'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { Contact } from '../src/components/Contact'
import { copyText } from '../src/lib/clipboard'
import { createContactHandler, productionServices, type ContactServices } from '../server/contact'
import { validatedContact } from '../shared/contact'

const valid = { name:'Hiring Team', email:'hiring@example.org', message:'Can we discuss the fee ledger?', website:'' }

function Form() {
  const [message,setMessage]=useState('')
  return createElement(Contact,{message,setMessage})
}
async function filledForm() {
  const user=userEvent.setup()
  render(createElement(Form))
  await user.type(screen.getByRole('textbox',{name:'Name'}), valid.name)
  await user.type(screen.getByRole('textbox',{name:'Email'}), valid.email)
  await user.type(screen.getByRole('textbox',{name:'Message'}), valid.message)
  return user
}
afterEach(() => { vi.restoreAllMocks() })

describe('contact form', () => {
  it('rejects empty fields, whitespace and invalid email before sending', async () => {
    const transport=vi.fn()
    vi.stubGlobal('fetch',transport)
    const user=userEvent.setup()
    render(createElement(Form))
    const button=screen.getByRole('button',{name:'Send message'})
    await user.click(button)
    expect((screen.getByRole('textbox',{name:'Name'}) as HTMLInputElement).validity.valueMissing).toBe(true)
    await user.type(screen.getByRole('textbox',{name:'Email'}),'bad-address')
    expect((screen.getByRole('textbox',{name:'Email'}) as HTMLInputElement).validity.typeMismatch).toBe(true)
    fireEvent.submit(button.closest('form')!)
    expect(screen.getByRole('alert').textContent).toContain('valid email')
    expect(transport).not.toHaveBeenCalled()
  })
  it('locks while pending, prevents duplicate submits and confirms accepted delivery', async () => {
    let resolve!: (value: Response) => void
    const transport=vi.fn(() => new Promise<Response>(r => {resolve=r}))
    vi.stubGlobal('fetch',transport)
    const user=await filledForm()
    await user.click(screen.getByRole('button',{name:'Send message'}))
    const pending=screen.getByRole('button',{name:'Sending…'}) as HTMLButtonElement
    expect(pending.disabled).toBe(true)
    fireEvent.submit(pending.closest('form')!)
    expect(transport).toHaveBeenCalledTimes(1)
    resolve(new Response(JSON.stringify({ok:true,status:'accepted'}),{status:200}))
    await waitFor(() => expect(screen.getByRole('status').textContent).toContain('accepted for delivery'))
    expect((screen.getByRole('textbox',{name:'Message'}) as HTMLTextAreaElement).value).toBe('')
  })
  it('keeps input and reuses its idempotency key after an unsuccessful request', async () => {
    const transport=vi.fn<typeof fetch>().mockResolvedValueOnce(new Response('{}',{status:503})).mockResolvedValueOnce(new Response('{}',{status:429,headers:{'Retry-After':'42'}}))
    vi.stubGlobal('fetch',transport)
    const user=await filledForm()
    await user.click(screen.getByRole('button',{name:'Send message'}))
    expect(screen.getByRole('alert').textContent).toContain('could not be confirmed')
    expect((screen.getByRole('textbox',{name:'Message'}) as HTMLTextAreaElement).value).toBe(valid.message)
    await user.click(screen.getByRole('button',{name:'Send message'}))
    expect(screen.getByRole('alert').textContent).toContain('42 seconds')
    expect(transport.mock.calls[0][1]?.headers).toEqual(transport.mock.calls[1][1]?.headers)
  })
  it('shows Copied only after a successful clipboard write', async () => {
    const user=userEvent.setup()
    const write=vi.spyOn(navigator.clipboard,'writeText').mockResolvedValue(undefined)
    render(createElement(Form))
    await user.click(screen.getByRole('button',{name:'Copy'}))
    expect(write).toHaveBeenCalledWith('bhandares71@gmail.com')
    expect(screen.getByRole('button',{name:'Copied'})).toBeTruthy()
  })
  it('falls back to a selected field and restores focus when clipboard access fails', async () => {
    userEvent.setup()
    vi.spyOn(navigator.clipboard,'writeText').mockRejectedValue(new Error('Denied'))
    const command=vi.fn(() => true)
    Object.defineProperty(document,'execCommand',{configurable:true,value:command})
    try {
      render(createElement(Form))
      const previous=screen.getByRole('button',{name:'Copy'})
      previous.focus()
      expect(await copyText('hello')).toBe(true)
      expect(command).toHaveBeenCalledWith('copy')
      expect(document.activeElement).toBe(previous)
    } finally { Reflect.deleteProperty(document,'execCommand') }
  })
})

function services() {
  return { take:vi.fn<ContactServices['take']>().mockResolvedValue({allowed:true,retryAfter:600}), deliver:vi.fn<ContactServices['deliver']>().mockResolvedValue(undefined) }
}
async function invoke(body: unknown, svc = services(), method='POST', extra: Record<string,string>={}, raw=false) {
  const req=Readable.from(raw ? [body] : []) as unknown as IncomingMessage & {body?:unknown}
  req.method=method
  req.headers={'content-type':'application/json',...extra}
  Object.defineProperty(req,'socket',{value:{remoteAddress:'127.0.0.1'}})
  if(!raw)req.body=body
  const headers: Record<string,unknown>={}
  let response: Record<string,unknown>={}
  const res={statusCode:0,setHeader:(key:string,value:unknown)=>{headers[key]=value},end:(text:string)=>{response=JSON.parse(text)}}
  await createContactHandler(svc)(req,res as unknown as ServerResponse)
  return {status:res.statusCode,body:response,headers,svc}
}
describe('contact API', () => {
  const relayEnv = { CONTACT_PROVIDER: 'formsubmit', SITE_URL: 'https://surya-code-eta.vercel.app' }
  it('sends enquiries to the fixed Gmail recipient and coalesces concurrent retries', async () => {
    const send = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ success: 'true' }))
    const relay = productionServices(relayEnv, send)
    await Promise.all([relay.deliver(valid, 'same'), relay.deliver(valid, 'same')])
    expect(send).toHaveBeenCalledTimes(1)
    expect(send.mock.calls[0][0]).toBe('https://formsubmit.co/ajax/bhandares71@gmail.com')
    expect(JSON.parse(String(send.mock.calls[0][1]?.body))).toMatchObject({email: valid.email, message: valid.message})
    for (let i = 0; i < 5; i++) expect((await relay.take('visitor')).allowed).toBe(true)
    expect((await relay.take('visitor')).allowed).toBe(false)
  })
  it('distinguishes activation and rejection from provider acceptance', async () => {
    const send = vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json({ message: 'Please activate your form' })).mockResolvedValueOnce(Response.json({ success: 'false' }))
    const relay = productionServices(relayEnv, send)
    await expect(relay.deliver(valid, 'first')).resolves.toBe('activation_pending')
    await expect(relay.deliver(valid, 'second')).rejects.toThrow()
    const svc = services()
    svc.deliver.mockResolvedValueOnce('activation_pending')
    expect(await invoke(valid, svc)).toMatchObject({ status: 202, body: {status:'activation_pending'} })
  })
  it('returns 200 after handing plain text to the delivery provider', async () => {
    const res=await invoke({...valid, name:' Hiring Team ', message:'Use <React> & APIs.'})
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ok:true,status:'accepted'})
    expect(res.svc.deliver.mock.calls[0][0]).toEqual({name:valid.name,email:valid.email,message:'Use <React> & APIs.'})
    expect(res.headers['Cache-Control']).toBe('no-store')
  })
  it.each([{},[],{...valid,email:'bad'},{...valid,website:'bot'},{...valid,name:'  '},{...valid,name:'User\nBcc: other'},{...valid,unexpected:'field'},{...valid,message:'x'.repeat(2001)}])('rejects invalid data and honeypots with 400',async (body: unknown) => {
    const res=await invoke(body)
    expect(res.status).toBe(400)
    expect(res.svc.deliver).not.toHaveBeenCalled()
  })
  it('validates streamed JSON and rejects malformed or oversized bodies', async () => {
    expect((await invoke(JSON.stringify(valid),services(),'POST',{},true)).status).toBe(200)
    expect((await invoke('{',services(),'POST',{},true)).status).toBe(400)
    expect((await invoke(valid,services(),'POST',{'content-length':'20000'})).status).toBe(400)
    expect((await invoke(valid,services(),'POST',{'content-type':'text/plain'})).status).toBe(400)
  })
  it('returns 429 with Retry-After before attempting delivery', async () => {
    const svc=services()
    svc.take.mockResolvedValue({allowed:false,retryAfter:37})
    const res=await invoke(valid,svc)
    expect(res.status).toBe(429)
    expect(res.body.error).toBe('RATE_LIMITED')
    expect(res.headers['Retry-After']).toBe(37)
    expect(svc.deliver).not.toHaveBeenCalled()
  })
  it('returns 405 for other methods and 503 when an upstream fails', async () => {
    const svc=services()
    expect((await invoke(valid,svc,'GET')).status).toBe(405)
    svc.take.mockRejectedValueOnce(new Error('unavailable'))
    expect((await invoke(valid,svc)).status).toBe(503)
    expect(svc.deliver).not.toHaveBeenCalled()
    svc.deliver.mockRejectedValueOnce(new Error('unavailable'))
    expect((await invoke(valid,svc)).status).toBe(503)
  })
  it('uses a shared Redis counter and provider idempotency without exposing raw IPs', async () => {
    const transport=vi.fn<typeof fetch>().mockResolvedValueOnce(new Response(JSON.stringify({result:[6,59]}))).mockResolvedValueOnce(new Response(JSON.stringify({id:'test-message'})))
    const adapter=productionServices({UPSTASH_REDIS_REST_URL:'https://redis.example.org',UPSTASH_REDIS_REST_TOKEN:'unit-test',CONTACT_FROM_EMAIL:'contact@example.org',RESEND_API_KEY:'unit-test'},transport)
    expect(await adapter.take('192.0.2.1')).toEqual({allowed:false,retryAfter:59})
    expect(String(transport.mock.calls[0][1]?.body)).not.toContain('192.0.2.1')
    await adapter.deliver(valid,'retry-key')
    const call=transport.mock.calls[1]
    expect((call[1]?.headers as Record<string,string>)['Idempotency-Key']).toBe('retry-key')
    expect(JSON.parse(String(call[1]?.body)).text).toContain(valid.message)
    expect(JSON.parse(String(call[1]?.body))).not.toHaveProperty('html')
  })
  it('fails closed when production secrets are missing', async () => {
    const transport=vi.fn<typeof fetch>()
    await expect(productionServices({},transport).take('local')).rejects.toThrow()
    expect(transport).not.toHaveBeenCalled()
    expect(validatedContact(null)).toBeNull()
  })
})


