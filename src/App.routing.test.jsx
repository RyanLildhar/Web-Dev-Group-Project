import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from './App'

vi.mock('./features/visualization/AtomVisualization', () => ({ default: () => <div>visualization</div> }))
vi.mock('./features/quiz/ElementQuiz', () => ({ default: () => <div>quiz</div> }))

const data = {
  elements: [
    { number: 1, name: 'Hydrogen', symbol: 'H', period: 1, phase: 'Gas', atomic_mass: 1.008, melt: 13.99, boil: 20.27, category: 'diatomic nonmetal', summary: 'Lightest.' },
    { number: 2, name: 'Helium', symbol: 'He', period: 1, phase: 'Gas', atomic_mass: 4.0026, melt: null, boil: 4.22, category: 'noble gas', summary: 'Noble.' },
  ],
}

beforeEach(() => {
  window.scrollTo = vi.fn()
  localStorage.clear()
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ json: () => Promise.resolve(data) }))
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const renderAt = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)

describe('App routing', () => {
  it('opens a deep link to an element directly', async () => {
    renderAt('/element/2')
    expect(await screen.findByRole('heading', { name: 'Helium' })).toBeInTheDocument()
  })

  it('opens the detail page from the grid and goes back to it', async () => {
    const user = userEvent.setup()
    renderAt('/')
    await user.click(await screen.findByText('Hydrogen', { selector: '.name' }))
    expect(await screen.findByRole('heading', { name: 'Hydrogen' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Back' }))
    expect(await screen.findByRole('heading', { name: /Elements of the Periodic Table/ })).toBeInTheDocument()
  })

  it('shows the favourites page at /favourites', async () => {
    renderAt('/favourites')
    expect(await screen.findByRole('heading', { name: 'Your Favourites' })).toBeInTheDocument()
  })

  it('shows a not-found page for an unknown route', async () => {
    renderAt('/nope')
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })
})