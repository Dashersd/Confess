import React, { createContext, useContext, useRef, useState, useEffect, useCallback } from 'react';

const AudioContext = createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export const useAudio = () => useContext(AudioContext);

const BGM_SRC = '/photograph.mp3';

export const AudioProvider = ({ children }) => {
    const bgmRef = useRef(null);
    const [isMuted, setIsMuted] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const isMutedRef = useRef(false);
    const audioCtxRef = useRef(null);

    useEffect(() => {
        const audio = new Audio(BGM_SRC);
        audio.loop = true;
        audio.preload = 'auto';
        audio.volume = 0.55;
        audio.setAttribute('playsinline', '');
        bgmRef.current = audio;

        const onPlay = () => setIsPlaying(true);
        const onPause = () => setIsPlaying(false);
        const onError = (e) => {
            console.error('Background audio failed to load:', e);
            setIsPlaying(false);
        };

        audio.addEventListener('play', onPlay);
        audio.addEventListener('pause', onPause);
        audio.addEventListener('error', onError);

        return () => {
            audio.removeEventListener('play', onPlay);
            audio.removeEventListener('pause', onPause);
            audio.removeEventListener('error', onError);
            audio.pause();
            audio.src = '';
            bgmRef.current = null;
        };
    }, []);

    const attemptPlay = useCallback(() => {
        const audio = bgmRef.current;
        if (!audio || isMutedRef.current) return;

        audio.muted = false;
        audio.volume = 0.55;

        if (audio.paused) {
            const playPromise = audio.play();
            if (playPromise !== undefined) {
                playPromise.catch(() => {
                    // Retry once on the next user gesture if browser blocked autoplay
                    const unlock = () => {
                        window.removeEventListener('pointerdown', unlock);
                        window.removeEventListener('keydown', unlock);
                        if (bgmRef.current && !isMutedRef.current && bgmRef.current.paused) {
                            bgmRef.current.play().catch(() => {});
                        }
                    };
                    window.addEventListener('pointerdown', unlock, { once: true });
                    window.addEventListener('keydown', unlock, { once: true });
                });
            }
        }
    }, []);

    const playBgm = useCallback(() => {
        attemptPlay();
    }, [attemptPlay]);

    const toggleMute = useCallback(() => {
        const audio = bgmRef.current;
        // If unmuted but not playing yet (e.g., clicked on start screen), start playing
        if (!isMutedRef.current && audio && audio.paused) {
            attemptPlay();
            return;
        }

        setIsMuted((prev) => {
            const nextMuted = !prev;
            isMutedRef.current = nextMuted;
            if (audio) {
                audio.muted = nextMuted;
                if (nextMuted) {
                    audio.pause();
                } else {
                    const playPromise = audio.play();
                    if (playPromise !== undefined) {
                        playPromise.catch(() => {});
                    }
                }
            }
            return nextMuted;
        });
    }, [attemptPlay]);

    const playSfx = useCallback((name, volume = 0.5) => {
        if (isMutedRef.current) return;

        if (!audioCtxRef.current) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return;
            audioCtxRef.current = new Ctx();
        }

        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
        }

        const t = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        if (name === 'sfx_chime') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(800, t);
            osc.frequency.exponentialRampToValueAtTime(1200, t + 0.1);
            gain.gain.setValueAtTime(0, t);
            gain.gain.linearRampToValueAtTime(volume * 0.3, t + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.01, t + 1.5);
            osc.start(t);
            osc.stop(t + 1.5);
        } else if (name === 'sfx_heartbeat') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(60, t);
            osc.frequency.exponentialRampToValueAtTime(40, t + 0.1);
            gain.gain.setValueAtTime(0, t);
            gain.gain.linearRampToValueAtTime(volume * 0.8, t + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.01, t + 0.4);
            osc.start(t);
            osc.stop(t + 0.4);

            const osc2 = ctx.createOscillator();
            const gain2 = ctx.createGain();
            osc2.type = 'sine';
            osc2.connect(gain2);
            gain2.connect(ctx.destination);
            osc2.frequency.setValueAtTime(60, t + 0.2);
            osc2.frequency.exponentialRampToValueAtTime(40, t + 0.3);
            gain2.gain.setValueAtTime(0, t + 0.2);
            gain2.gain.linearRampToValueAtTime(volume * 0.6, t + 0.25);
            gain2.gain.exponentialRampToValueAtTime(0.01, t + 0.6);
            osc2.start(t + 0.2);
            osc2.stop(t + 0.6);
        } else if (name === 'sfx_click') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(300, t);
            osc.frequency.exponentialRampToValueAtTime(100, t + 0.05);
            gain.gain.setValueAtTime(0, t);
            gain.gain.linearRampToValueAtTime(volume * 0.2, t + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
            osc.start(t);
            osc.stop(t + 0.1);
        } else if (name === 'sfx_paper') {
            const bufferSize = ctx.sampleRate * 0.5;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            const noise = ctx.createBufferSource();
            noise.buffer = buffer;

            const filter = ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.value = 1000;

            noise.connect(filter);
            filter.connect(gain);

            gain.gain.setValueAtTime(0, t);
            gain.gain.linearRampToValueAtTime(volume * 0.15, t + 0.1);
            gain.gain.exponentialRampToValueAtTime(0.01, t + 0.5);

            noise.start(t);
            noise.stop(t + 0.5);
        }
    }, []);

    return (
        <AudioContext.Provider value={{ playBgm, playSfx, toggleMute, isMuted, isPlaying }}>
            {children}
        </AudioContext.Provider>
    );
};
