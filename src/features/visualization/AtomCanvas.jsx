// ai usage
import { useRef, useEffect, useState } from 'react';

export default function AtomCanvas({ element }) {
    const canvasRef = useRef(null);
    const elapsedTime = useRef(0);

    const [isPlaying, setIsPlaying] = useState(() =>
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        if (!ctx) return;

        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const shells = element.shells;

        let animationId;
        let previousTime = null;

        const spacing = Math.min(
            40,
            115 / Math.max(1, shells.length - 1)
        );

        function draw(timestamp) {
            if (isPlaying && previousTime !== null) {
                elapsedTime.current += (timestamp - previousTime) / 1000;
            }

            previousTime = timestamp;

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // draw nucleus
            ctx.beginPath();
            ctx.arc(centerX, centerY, 20, 0, Math.PI * 2);
            ctx.fillStyle = '#334155';
            ctx.fill();

            // draw element symbol
            ctx.fillStyle = 'white';
            ctx.font = 'bold 16px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(element.symbol, centerX, centerY);

            // draw electron shells
            shells.forEach((electronCount, index) => {
                const radius = 40 + index * spacing;

                ctx.beginPath();
                ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
                ctx.strokeStyle = '#94a3b8';
                ctx.stroke();

                const speed = 0.8 / (index + 1);
                const direction = index % 2 === 0 ? 1 : -1;

                // Draw moving electrons
                for (let i = 0; i < electronCount; i++) {
                    const angle =
                        (i / electronCount) * Math.PI * 2
                        + elapsedTime.current * speed * direction;

                    const x = centerX + radius * Math.cos(angle);
                    const y = centerY + radius * Math.sin(angle);

                    ctx.beginPath();
                    ctx.arc(x, y, 5, 0, Math.PI * 2);
                    ctx.fillStyle = '#38bdf8';
                    ctx.fill();
                }
            });

            if (isPlaying) {
                animationId = requestAnimationFrame(draw);
            }
        }

        draw(performance.now());

        // Stop animation when leaving the page
        return () => cancelAnimationFrame(animationId);

    }, [element, isPlaying]);

    return (
        <div className="atom-canvas-container">
            <canvas
                ref={canvasRef}
                width={360}
                height={360}
                role="img"
                aria-label={`${element.name} electron shell diagram`}
            />

            <p>Electron shells: {element.shells.join(', ')}</p>

            <button
                type="button"
                onClick={() => setIsPlaying(previous => !previous)}
            >
                {isPlaying ? 'Pause Animation' : 'Play Animation'}
            </button>
        </div>
    );
}