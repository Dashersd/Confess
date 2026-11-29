import React, { useState } from 'react';

const createConfettiPieces = (count) => {
    const colors = ['#ff8fa3', '#ffb3c1', '#fb6f92', '#ffffff', '#ffccd5'];
    return Array.from({ length: count }).map((_, i) => {
        const size = Math.random() * 14 + 10;
        return {
            id: i,
            left: `${Math.random() * 100}%`,
            fontSize: `${size}px`,
            color: colors[Math.floor(Math.random() * colors.length)],
            opacity: 0.65 + Math.random() * 0.3,
            animationDuration: `${4.5 + Math.random() * 4}s`,
            animationDelay: `-${Math.random() * 6}s`
        };
    });
};

const Confetti = ({ count = 55 }) => {
    const [confettiPieces] = useState(() => createConfettiPieces(count));

    return (
        <div className="confetti-layer" aria-hidden="true">
            {confettiPieces.map((piece) => (
                <div
                    key={piece.id}
                    className="confetti-piece"
                    style={{
                        left: piece.left,
                        fontSize: piece.fontSize,
                        color: piece.color,
                        opacity: piece.opacity,
                        animationDuration: piece.animationDuration,
                        animationDelay: piece.animationDelay
                    }}
                >
                    ❤
                </div>
            ))}
        </div>
    );
};

export default Confetti;
