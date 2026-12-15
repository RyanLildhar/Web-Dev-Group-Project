import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import ElementDetail from './ElementDetail'

// the visualization and quiz have their own tests (and the quiz calls a live API)
vi.mock('../visualization/AtomVisualization', () => ({ default: () => <div>visualization</div> }))
vi.mock('../quiz/ElementQuiz', () => ({ default: ({ elementKey }) => <div>quiz for {elementKey}</div> }))

const elements = [
  { number: 1, name: 'Hydrogen', symbol: 'H', atomic_mass: 1.008, melt: 13.99, boil: 20.27, category: 'diatomic nonmetal', summary: 'Lightest element.' },
  { number: 2, name: 'Helium', symbol: 'He', atomic_mass: 4.0026, melt: null, boil: 4.22, category: 'noble gas', summary: 'A noble gas.' },
  { number: 3, name: 'Lithium', symbol: 'Li', atomic_mass: 6.94, melt: 453.65, boil: 1603, category: 'alkali metal', summary: 'A soft metal.' },
]

function renderAt(path, list = elements) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/" element={<p>home page</p>} />
        <Route
          path="/element/:number"
          element={<ElementDetail elements={list} isFavourite={() => false} onToggleFavourite={() => {}} />}
        />
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  window.scrollTo = vi.fn()
})
afterEach(cleanup)

describe('ElementDetail route', () => {
  it('shows the element named in the URL', () => {
    renderAt('/element/2')
    expect(screen.getByRole('heading', { name: 'Helium' })).toBeInTheDocument()
    expect(screen.getByText(/Atomic Number: 2/)).toBeInTheDocument()
    expect(screen.getByRole('heading', {name: 'Isotopes of Helium'})).toBeInTheDocument()
    expect(screen.getByText('visualization')).toBeInTheDocument()
  })

  it('shows "Not available" instead of null for missing values', () => {
    renderAt('/element/2')
    expect(screen.getByText(/Melting point: Not available/)).toBeInTheDocument()
    expect(screen.queryByText(/null/)).not.toBeInTheDocument()
  })

  it('shows a not-found message for an unknown number', () => {
    renderAt('/element/999')
    expect(screen.getByRole('heading', { name: 'Element not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Return Home' })).toHaveAttribute('href', '/')
  })

  it('shows a loading message until the data arrives', () => {
    renderAt('/element/1', [])
    expect(screen.getByRole('status')).toHaveTextContent(/loading/i)
  })

  it('links to the previous and next elements', () => {
    renderAt('/element/2')
    expect(screen.getByRole('link', { name: /Hydrogen/ })).toHaveAttribute('href', '/element/1')
    expect(screen.getByRole('link', { name: /Lithium/ })).toHaveAttribute('href', '/element/3')
  })

  it('has no previous link on the first element and no next link on the last', () => {
    renderAt('/element/1')
    expect(screen.queryByRole('link', { name: /←/ })).not.toBeInTheDocument()
    cleanup()
    renderAt('/element/3')
    expect(screen.queryByRole('link', { name: /→/ })).not.toBeInTheDocument()
  })

  it('navigates to the next element when its link is clicked', async () => {
    const user = userEvent.setup()
    renderAt('/element/1')
    await user.click(screen.getByRole('link', { name: /Helium/ }))
    expect(screen.getByRole('heading', { name: 'Helium' })).toBeInTheDocument()
  })

  it('goes home from Back when the page was opened directly', async () => {
    const user = userEvent.setup()
    renderAt('/element/1')
    await user.click(screen.getByRole('link', { name: 'Back' }))
    expect(screen.getByText('home page')).toBeInTheDocument()
  })
})