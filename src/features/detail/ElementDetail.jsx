import { useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import FavouriteButton from '../favourites/components/FavouriteButton'
import AtomVisualization from '../visualization/AtomVisualization'
import ElementQuiz from '../quiz/ElementQuiz'

const show = (value, unit = '') =>
  value === null || value === undefined ? 'Not available' : `${value}${unit}`

// Detail page for /element/:number. The element comes from the URL, not from App state,
// so the page can be linked to, refreshed, and left with the browser back button.
export default function ElementDetail({ elements, isFavourite, onToggleFavourite }) {
  const { number } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const headingRef = useRef(null)

  const atomicNumber = Number(number)
  const index = elements.findIndex((el) => el.number === atomicNumber)
  const element = index === -1 ? null : elements[index]
  const previous = index > 0 ? elements[index - 1] : null
  const next = index !== -1 && index < elements.length - 1 ? elements[index + 1] : null

  // new element: start at the top and move keyboard / screen reader focus to the heading
  useEffect(() => {
    window.scrollTo?.(0, 0)
    headingRef.current?.focus()
  }, [element?.number])

  // go back to wherever the user came from (grid with filters, favourites), or home if they landed here directly
  const goBack = () => {
    if (location.key !== 'default') navigate(-1)
    else navigate('/')
  }

  // data still loading
  if (elements.length === 0) {
    return <p role="status">Loading element…</p>
  }

  if (!element) {
    return (
      <article className="detail-view">
        <h1 ref={headingRef} tabIndex={-1}>Element not found</h1>
        <p>There is no element with atomic number “{number}”.</p>
        <Link className="detail-back-link" to="/">Return Home</Link>
      </article>
    )
  }

  return (
    <article className="detail-view">
      <h1 ref={headingRef} tabIndex={-1}>{element.name}</h1>
      <p>Atomic Number: {element.number}</p>
      <p>Atomic Mass: {show(element.atomic_mass)}</p>
      <p>Melting point: {show(element.melt, ' K')}</p>
      <p>Boiling point: {show(element.boil, ' K')}</p>
      <p>Category: {element.category}</p>
      <p>Summary: {element.summary}</p>

      <FavouriteButton
        element={element}
        isFavourite={isFavourite(element.number)}
        onToggle={onToggleFavourite}
      />

      <AtomVisualization element={element} />

      <div className="detail-quiz-wrapper">
        <ElementQuiz elementKey={element.number} />
      </div>

      <nav aria-label="Element navigation" className="detail-pager">
        {previous ? (
          <Link to={`/element/${previous.number}`} rel="prev">← {previous.name}</Link>
        ) : <span />}
        {next ? (
          <Link to={`/element/${next.number}`} rel="next">{next.name} →</Link>
        ) : <span />}
      </nav>

      <a
        href="/"
        className="detail-back-link"
        onClick={(e) => { e.preventDefault(); goBack() }}
      >
        Back
      </a>
    </article>
  )
}