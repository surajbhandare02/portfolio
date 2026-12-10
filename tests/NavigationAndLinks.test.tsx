import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Header } from '../src/components/Header'
import { Hero } from '../src/components/Hero'
import { profile } from '../src/data/portfolio'

describe('navigation and link accessibility', () => {
  it('wires the four professional contact links to the exact destinations', () => {
    render(<Hero/>)
    for (const [name, href] of Object.entries({ GitHub:'https://github.com/surajbhandare02', LinkedIn:'https://www.linkedin.com/in/suraj-bhandare02', ORCID:'https://orcid.org/0009-0004-5671-0447', Email:'mailto:bhandares71@gmail.com' })) {
      expect(screen.getByRole('link',{name}).getAttribute('href')).toBe(href)
    }
    expect(screen.getByRole('img').getAttribute('alt')).toContain(profile.name)
  })
  it('locks scroll, dismisses on Escape and restores focus', async () => {
    const user = userEvent.setup()
    render(<Header/>)
    const trigger = screen.getByRole('button',{name:'Open menu'})
    await user.click(trigger)
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(document.body.style.overflow).toBe('hidden')
    await user.keyboard('{Escape}')
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(document.body.style.overflow).toBe('')
    expect(document.activeElement).toBe(trigger)
  })
  it('dismisses on an outside pointer event and on a navigation selection', async () => {
    const user = userEvent.setup()
    render(<><Header/><section id="systems" tabIndex={-1}>API</section></>)
    const trigger=screen.getByRole('button',{name:'Open menu'})
    await user.click(trigger)
    fireEvent.pointerDown(document.body)
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    await user.click(trigger)
    await user.click(within(screen.getByRole('navigation')).getByRole('link',{name:'Systems'}))
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(document.body.style.overflow).toBe('')
  })
  it('labels icon-only controls, hides decorative SVGs and uses a consistent stroke', () => {
    const { container } = render(<><Header/><Hero/></>)
    for (const b of container.querySelectorAll('button')) if (!b.textContent?.trim()) expect(b.getAttribute('aria-label')).toBeTruthy()
    for (const svg of container.querySelectorAll('svg')) {
      expect(svg.getAttribute('aria-hidden')).toBe('true')
      expect(svg.getAttribute('stroke-width')).toBe('1.5')
    }
  })
  it('keeps an explicitly targeted desktop section active when two anchors share a row', () => {
    render(<><Header/><section id="achievements"/><section id="education"/></>)
    for (const id of ['achievements','education']) {
      vi.spyOn(document.getElementById(id)!, 'getBoundingClientRect').mockReturnValue({top:80} as DOMRect)
    }
    for (const label of ['Achievements', 'Education']) {
      history.replaceState(null,'','#' + label.toLowerCase())
      fireEvent(window,new Event('hashchange'))
      expect(screen.getByRole('link',{name:label}).getAttribute('aria-current')).toBe('location')
    }
    history.replaceState(null,'','/')
  })
})

