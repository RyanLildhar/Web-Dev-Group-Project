import { useEffect, useRef, useState } from 'react';
import '@google/model-viewer';

export default function AtomModel({ element }) {
    const modelRef = useRef(null);
    const [error, setError] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);
    const [hasAnimation, setHasAnimation] = useState(false);

    useEffect(() => {
        const viewer = modelRef.current;

        if (!viewer) return;

        function handleError() {
            setError(true);
        }

        function handleLoad() {
            setHasAnimation(viewer.availableAnimations.length > 0);
        }

        viewer.addEventListener('error', handleError);
        viewer.addEventListener('load', handleLoad);

        if (viewer.loaded) {
            handleLoad();
        }

        return () => {
            viewer.removeEventListener('error', handleError);
            viewer.removeEventListener('load', handleLoad);
        };
    }, [element.bohr_model_3d]);

    function toggleAnimation() {
        const viewer = modelRef.current;

        if (!viewer || !hasAnimation) return;

        if (viewer.paused) {
            viewer.play();
            setIsAnimating(true);
        } else {
            viewer.pause();
            setIsAnimating(false);
        }
    }

    if (!element.bohr_model_3d || error) {
        return (
            <p role="status">
                3D model unavailable. Please use the 2D view.
            </p>
        );
    }

    return (
        <div className="atom-model">
            {/* Particle colour legend */}
            <ul className="atom-legend" aria-label="Particle colour legend">
                <li>
                    <span className="particle-dot proton" aria-hidden="true" />
                    Proton (+)
                </li>
                <li>
                    <span className="particle-dot neutron" aria-hidden="true" />
                    Neutron (0)
                </li>
                <li>
                    <span className="particle-dot electron" aria-hidden="true" />
                    Electron (−)
                </li>
            </ul>

            {/*3d model */}
            <model-viewer
                ref={modelRef}
                src={element.bohr_model_3d}
                alt={`3D atomic model of ${element.name}`}
                camera-controls=""
                touch-action="pan-y"/>

            <p>Drag to rotate. Scroll or pinch to zoom.</p>

            <div className="atom-view-controls">
                {/* play/pause */}
                {hasAnimation && (
                    <button type="button" onClick={toggleAnimation}>
                        {isAnimating ? 'Pause Animation' : 'Play Animation'}
                    </button>
                )}

                {/*zoom in*/}
                <button
                    type="button"
                    className="atom-zoom-btn"
                    aria-label="Zoom in"
                    title="Zoom in"
                    onClick={() => modelRef.current?.zoom(1)}>

                    <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        aria-hidden="true">

                        <circle cx="10" cy="10" r="7" />
                        <path d="M15 15 L21 21" />
                        <path d="M7 10 H13 M10 7 V13" />
                    </svg>
                </button>

                {/*zoom out*/}
                <button
                    type="button"
                    className="atom-zoom-btn"
                    aria-label="Zoom out"
                    title="Zoom out"
                    onClick={() => modelRef.current?.zoom(-1)}>

                    <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        aria-hidden="true">

                        <circle cx="10" cy="10" r="7" />
                        <path d="M15 15 L21 21" />
                        <path d="M7 10 H13" />
                    </svg>
                </button>
            </div>
        </div>
    );
}
