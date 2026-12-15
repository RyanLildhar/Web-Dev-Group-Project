import { useState } from 'react';
import AtomCanvas from './AtomCanvas';
import AtomModel from './AtomModel';
import './visualization.css';

export default function AtomVisualization({ element }) {
    const [view, setView] = useState('2d');

    return (
        <section className="atom-visualization">
            <h2>Atomic Structure</h2>

            <div className="atom-view-controls">
                <button
                    type="button"
                    aria-pressed={view === '2d'}
                    onClick={() => setView('2d')}>

                    2D View
                </button>

                <button
                    type="button"
                    aria-pressed={view === '3d'}
                    onClick={() => setView('3d')}>

                    3D View
                </button>
            </div>

            {view === '2d' ? (
                <AtomCanvas element={element}/>
            ) : (
                <AtomModel
                    key={element.number}
                    element={element}/>
            )}

            <p>Simplified atomic model</p>
        </section>
    );
}