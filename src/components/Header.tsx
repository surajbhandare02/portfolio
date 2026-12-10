import { useEffect, useRef, useState } from 'react'
import { navigation, profile } from '../data/portfolio'
import { Icon } from './Icon'

export function Wordmark() {
  const [name, suffix] = profile.brand.split('.')
  return <span className="wordmark"><span className="brand-icon"><Icon name="terminal" size={18}/></span><span>{name}<span className="brand-suffix">.{suffix}</span></span></span>
}

export function Header() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const trigger = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)
  useEffect(() => {
    function track() {
      const target = window.location.hash.slice(1)
      const ids = navigation.filter(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= 130)
      const last = ids.at(-1)
      if (!last) { setActive(''); return }
      const top = document.getElementById(last.id)!.getBoundingClientRect().top
      const row = ids.filter(({ id }) => Math.abs(document.getElementById(id)!.getBoundingClientRect().top - top) < 2)
      setActive(row.find(item => item.id === target)?.id ?? row[0].id)
    }
    const media = window.matchMedia('(min-width: 861px)')
    const resized = () => { if (media.matches) setOpen(false) }
    track()
    window.addEventListener('scroll', track, { passive: true })
    window.addEventListener('hashchange', track)
    window.addEventListener('resize', track)
    media.addEventListener('change', resized)
    return () => { window.removeEventListener('scroll', track); window.removeEventListener('hashchange', track); window.removeEventListener('resize', track); media.removeEventListener('change', resized) }
  }, [])
  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden' 
    function dismiss(event: KeyboardEvent) {
      if (event.key === 'Escape') { setOpen(false); trigger.current?.focus() }
    }
    function leave(event: Event) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('keydown', dismiss)
    document.addEventListener('focusin', leave)
    document.addEventListener('pointerdown', leave)
    return () => {
      document.body.style.overflow = previous
      document.removeEventListener('keydown', dismiss)
      document.removeEventListener('focusin', leave)
      document.removeEventListener('pointerdown', leave)
    }
  }, [open])
  return <header className="header" ref={header}>
    <a className="skip-link" href="#main">Skip to content</a>
    <div className="shell navbar">
      <a className="brand" href="#home" aria-label={profile.brand + ' home'} onClick={() => setOpen(false)}><Wordmark/></a>
      <button className="mobile-toggle icon-button" type="button" ref={trigger} aria-controls="navigation" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}><Icon name={open ? 'close' : 'menu'}/></button>
      <nav id="navigation" className={'nav-links' + (open ? ' is-open' : '')} aria-label="Main navigation">
        {navigation.map(({ id, label }) => <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined} onClick={() => { setOpen(false); document.getElementById(id)?.focus({ preventScroll: true }) }}>{label}</a>)}
        <a className="resume-link" href={profile.resume} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}><Icon name="file" size={15}/> Resume</a>
      </nav>
    </div>
  </header>
}

