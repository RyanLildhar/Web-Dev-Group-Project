import AtomCanvas from './AtomCanvas';
import './visualization.css';

export default function AtomVisualization({ element }) {
    return (
        <section className="atom-visualization">
            <h2>Atomic Structure</h2>

            <AtomCanvas element={element} />

            <p>Simplified Bohr model</p>
        </section>
    );
}