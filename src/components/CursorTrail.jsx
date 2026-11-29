import React, { useEffect, useRef } from 'react';

const CursorTrail = () => {
    const canvasRef = useRef(null);
    const particles = useRef([]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId;

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = window.innerWidth * dpr;
            canvas.height = window.innerHeight * dpr;
            canvas.style.width = `${window.innerWidth}px`;
            canvas.style.height = `${window.innerHeight}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        const spawnParticles = (x, y) => {
            if (typeof x !== 'number' || typeof y !== 'number') return;
            for (let i = 0; i < 2; i++) {
                particles.current.push({
                    x,
                    y,
                    vx: (Math.random() - 0.5) * 1.6,
                    vy: (Math.random() - 0.5) * 1.6 - 0.8,
                    life: 1,
                    size: Math.random() * 2.8 + 1.2,
                    hue: 340 + Math.random() * 25
                });
            }
            if (particles.current.length > 80) {
                particles.current.splice(0, particles.current.length - 80);
            }
        };

        const handleMouseMove = (e) => {
            spawnParticles(e.clientX, e.clientY);
        };

        const handleTouchMove = (e) => {
            const touch = e.touches && e.touches[0];
            if (touch) {
                spawnParticles(touch.clientX, touch.clientY);
            }
        };

        window.addEventListener('resize', resize);
        window.addEventListener('mousemove', handleMouseMove, { passive: true });
        window.addEventListener('touchmove', handleTouchMove, { passive: true });
        resize();

        const animate = () => {
            ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

            particles.current = particles.current.filter(p => p.life > 0.02);

            particles.current.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;
                p.life -= 0.022;
                p.size *= 0.96;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = `hsla(${p.hue}, 95%, 78%, ${Math.max(p.life, 0)})`;
                ctx.fill();
            });

            animationFrameId = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            window.removeEventListener('resize', resize);
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('touchmove', handleTouchMove);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            style={{
                position: 'fixed',
                inset: 0,
                pointerEvents: 'none',
                zIndex: 9999
            }}
        />
    );
};

export default CursorTrail;
