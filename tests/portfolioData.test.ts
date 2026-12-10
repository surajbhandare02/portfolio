import { describe, expect, it } from 'vitest'
import { achievements, architecture, categories, education, endpoints, profile, projects, skills, socialLinks } from '../src/data/portfolio'

describe('portfolio data integrity', () => {
  it('contains meaningful text throughout the recruiter-facing data', () => {
    const content = [profile, projects, architecture, skills, achievements, education, endpoints]
    function visit(value: unknown) {
      if (typeof value === 'string') {
        expect(value.trim().length).toBeGreaterThan(0)
        expect(value).not.toMatch(/lorem ipsum|\[insert[^\]]*\]|\bTODO\b|your[-_ ](?:github|name|url)/i)
      } else if (value && typeof value === 'object') Object.values(value).forEach(visit)
    }
    visit(content)
  })
  it('has five unique projects with real categories, engineering scope and architecture notes', () => {
    expect(projects).toHaveLength(5)
    expect(new Set(projects.map(p => p.id)).size).toBe(5)
    for (const p of projects) {
      expect(categories.slice(1)).toContain(p.category)
      expect((p.stack ?? p.focus)?.length).toBeGreaterThan(0)
      expect(p.work.length).toBeGreaterThan(0)
      expect(Object.keys(architecture[p.id]).sort()).toEqual(['api','deployment','errors','model'])
      for (const href of [p.live, p.code].filter(Boolean)) expect(new URL(href!).protocol).toBe('https:')
    }
  })
  it('keeps all four skill groups and valid HTTPS professional profiles', () => {
    expect(skills).toHaveLength(4)
    for (const group of skills) expect(new Set(group.items).size).toBe(group.items.length)
    for (const social of socialLinks) {
      const url = new URL(social.href)
      if (social.label === 'Email') expect(social.href).toBe('mailto:' + profile.email)
      else { expect(url.protocol).toBe('https:'); expect(url.hostname).toContain('.') }
    }
  })
  it('defines success and failure responses for each unique endpoint', () => {
    expect(new Set(endpoints.map(e => e.path)).size).toBe(4)
    for (const e of endpoints) {
      expect(e.responses[0].code).toBeLessThan(300)
      expect(e.responses.some(r => r.code >= 400)).toBe(true)
    }
  })
})

