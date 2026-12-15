import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AtomVisualization from './AtomVisualization'
import AtomModel from './AtomModel'

// model-viewer is a web component that needs a real browser, so skip loading it in jsdom
vi.mock('@google/model-viewer', () => ({}))

const hydrogen = {
  number: 1,
  name: 'Hydrogen',
  symbol: 'H',
  shells: [1],
  bohr_model_3d: 'https://example.com/hydrogen.glb',
}

const noModel = { ...hydrogen, bohr_model_3d: null }

beforeEach(() => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: false })
  HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue({
    clearRect: vi.fn(), beginPath: vi.fn(), arc: vi.fn(), fill: vi.fn(),
    stroke: vi.fn(), fillText: vi.fn(),
  })
  vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1)
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {})
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('AtomVisualization', () => {
  it('shows the 2D view first with an accessible canvas', () => {
    render(<AtomVisualization element={hydrogen} />)
    expect(screen.getByRole('button', { name: '2D View' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: '3D View' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('img', { name: /Hydrogen electron shell diagram/i })).toBeInTheDocument()
  })

  it('switches to the 3D view and back', async () => {
    const user = userEvent.setup()
    render(<AtomVisualization element={hydrogen} />)

    await user.click(screen.getByRole('button', { name: '3D View' }))
    expect(screen.getByRole('button', { name: '3D View' })).toHaveAttribute('aria-pressed', 'true')
    expect(await screen.findByText(/drag to rotate/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '2D View' }))
    expect(screen.getByRole('img', { name: /electron shell diagram/i })).toBeInTheDocument()
  })

  it('shows a fallback in 3D when the element has no model', async () => {
    const user = userEvent.setup()
    render(<AtomVisualization element={noModel} />)
    await user.click(screen.getByRole('button', { name: '3D View' }))
    expect(await screen.findByRole('status')).toHaveTextContent(/3D model unavailable/i)
  })
})

describe('AtomCanvas animation', () => {
  it('pauses and resumes the animation', async () => {
    const user = userEvent.setup()
    render(<AtomVisualization element={hydrogen} />)

    await user.click(screen.getByRole('button', { name: 'Pause Animation' }))
    expect(screen.getByRole('button', { name: 'Play Animation' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Play Animation' }))
    expect(screen.getByRole('button', { name: 'Pause Animation' })).toBeInTheDocument()
  })

  it('starts paused when the user prefers reduced motion', () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true })
    render(<AtomVisualization element={hydrogen} />)
    expect(screen.getByRole('button', { name: 'Play Animation' })).toBeInTheDocument()
  })
})

describe('AtomModel', () => {
  it('shows the fallback if the model fails to load', async () => {
    const { container } = render(<AtomModel element={hydrogen} />)
    container.querySelector('model-viewer').dispatchEvent(new Event('error'))
    expect(await screen.findByRole('status')).toHaveTextContent(/3D model unavailable/i)
  })

  it('renders the legend and a labelled viewer', () => {
    const { container } = render(<AtomModel element={hydrogen} />)
    expect(screen.getByRole('list', { name: /particle colour legend/i })).toBeInTheDocument()
    expect(container.querySelector('model-viewer')).toHaveAttribute('alt', '3D atomic model of Hydrogen')
  })
})