import React, { useState, useEffect, useRef } from 'react';

const TypewriterText = ({
    text,
    speed = 40,
    delay = 0,
    onComplete,
    className = ""
}) => {
    const [displayedText, setDisplayedText] = useState("");
    const [isStarted, setIsStarted] = useState(false);
    const onCompleteRef = useRef(onComplete);
    const hasCompletedRef = useRef(false);

    useEffect(() => {
        onCompleteRef.current = onComplete;
    }, [onComplete]);

    useEffect(() => {
        hasCompletedRef.current = false;
        const startTimer = setTimeout(() => {
            setDisplayedText("");
            setIsStarted(true);
        }, delay);

        return () => clearTimeout(startTimer);
    }, [text, delay]);

    useEffect(() => {
        if (!isStarted) return;

        if (displayedText.length < text.length) {
            const charTimer = setTimeout(() => {
                setDisplayedText(text.slice(0, displayedText.length + 1));
            }, speed);
            return () => clearTimeout(charTimer);
        } else if (!hasCompletedRef.current) {
            if (onCompleteRef.current) {
                const completeTimer = setTimeout(() => {
                    if (!hasCompletedRef.current) {
                        hasCompletedRef.current = true;
                        onCompleteRef.current?.();
                    }
                }, 600);
                return () => clearTimeout(completeTimer);
            }
        }
    }, [displayedText, text, speed, isStarted]);

    return (
        <div className={className} style={{ minHeight: '1.4em' }}>
            {displayedText}
            {isStarted && displayedText.length < text.length && (
                <span className="type-cursor" aria-hidden="true" />
            )}
        </div>
    );
};

export default TypewriterText;
