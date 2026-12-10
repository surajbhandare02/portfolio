import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Projects } from '../src/components/Projects'
import { Systems } from '../src/components/Systems'
import { endpoints } from '../src/data/portfolio'

describe('project browsing', () => {
  it('keeps the active filter, project count and cards synchronized', async () => {
    const user = userEvent.setup()
    render(<Projects request={() => {}}/>)
    const filters = within(screen.getByRole('group',{name:'Filter projects by category'}))
    for (const [category,count] of [['Full-Stack',3],['Security & Research',1],['Web Apps',1],['All',5]] as const) {
      const button=filters.getByRole('button',{name:category})
      await user.click(button)
      expect(button.getAttribute('aria-pressed')).toBe('true')
      expect(filters.getAllByRole('button',{pressed:true})).toHaveLength(1)
      expect(screen.getAllByRole('article')).toHaveLength(count)
      expect(screen.getByRole('status').textContent).toContain(String(count))
    }
  })
  it('expands one card’s architecture notes and collapses them again', async () => {
    const user=userEvent.setup()
    render(<Projects request={() => {}}/>)
    const card=screen.getAllByRole('article')[0]
    const summary=within(card).getByText('Architecture Notes')
    const details=summary.closest('details')!
    expect(details.open).toBe(false)
    await user.click(summary)
    expect(details.open).toBe(true)
    expect(within(details).getByText('Database model')).toBeTruthy()
    expect(within(details).getByText('Deployment')).toBeTruthy()
    expect(screen.getAllByRole('article')[1].querySelector('details')?.open).toBe(false)
    await user.click(summary)
    expect(details.open).toBe(false)
  })
})
describe('backend inspector', () => {
  it('renders all endpoint examples and every documented status and JSON body', async () => {
    const user=userEvent.setup()
    render(<Systems/>)
    for(const endpoint of endpoints) {
      await user.click(screen.getByRole('button',{name:endpoint.method+' '+endpoint.title}))
      expect(screen.getByRole('heading',{name:endpoint.method+' '+endpoint.path})).toBeTruthy()
      expect(screen.getByLabelText('Example request').textContent).toBe(endpoint.request)
      expect(screen.getByRole('status').textContent).toContain(String(endpoint.responses[0].code))
      for(const [i, response] of endpoint.responses.entries()) {
        await user.selectOptions(screen.getByRole('combobox',{name:'Response scenario'}),String(i))
        expect(screen.getByRole('status').textContent).toBe('HTTP '+response.code+' · '+response.label)
        expect(JSON.parse(screen.getByLabelText('Example response').textContent!)).toEqual(response.body)
      }
    }
  })
})

