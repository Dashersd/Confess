import React, { useState } from 'react';

const createPetals = () =>
    Array.from({ length: 15 }).map((_, i) => ({
        id: i,
        left: `${Math.random() * 100}vw`,
        animationDelay: `${Math.random() * 5}s`,
        animationDuration: `${5 + Math.random() * 5}s`,
        transform: `scale(${0.5 + Math.random()})`
    }));

const Petals = () => {
    const [petals] = useState(createPetals);
    return (
        <div className="petals-container" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }}>
            {petals.map((p) => (
                <div
                    key={p.id}
                    className="floating-petal"
                    style={{
                        left: p.left,
                        animationDelay: p.animationDelay,
                        animationDuration: p.animationDuration,
                        transform: p.transform
                    }}
                />
            ))}
        </div>
    );
};

export default Petals;
