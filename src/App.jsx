import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import './App.css';
import ParticleBackground from './components/ParticleBackground';
import TypewriterText from './components/TypewriterText';
import Confetti from './components/Confetti';
import CursorTrail from './components/CursorTrail';
import { useAudio, AudioProvider } from './components/AudioProvider';
import InstallPWA from './components/InstallPWA';
import {
  SunriseHorizon,
  TwinStarsArc,
  KeepsakePolaroid,
  AmbientFireflies,
  OpeningSakuraBlossom,
  FloatingLanternSky
} from './components/RomanticAnimations';

const INTRO_SCRIPT = [
  "Some feelings bloom quietly…",
  "Like petals drifting across the miles.",
  "Soft. Honest. Impossible to ignore."
];

const CONFESSION_SCRIPT = [
  "Hello Baby,",
  "I don't know how to say this perfectly, but I want to be honest with you about how I feel.",
  "Since January, we've been talking and slowly getting to know each other. Now that it's November, I realize how much you have become someone special to me. Even though we're far away and have only talked through an online platform, my feelings for you are genuine.",
  "I also want to apologize for the times when we didn't talk much. Sometimes, things get busy, and I know I haven't always been present. But please don't think that it means I've forgotten about you or stopped caring.",
  "I want you to know that I genuinely like you for who you are. I'm not here to rush you or make you feel pressured. I just want to be honest about my feelings and show you that my intentions are sincere.",
  "I cannot promise that the distance will be easy, but I can promise to be patient, understanding, and willing to take things one step at a time.",
  "I hope that someday, we can finally meet, see each other in person, and create memories beyond our online conversations.",
  "Until that day comes, I just want you to know that someone far away genuinely cares about you.",
  "With sincerity,",
  "Dash"
];

const MAX_PETAL_POOL = 50;
const PETAL_POOL = Array.from({ length: MAX_PETAL_POOL }, (_, idx) => {
  // Deterministic golden-ratio spread so render remains pure
  const frac = (offset) => ((idx * 0.61803398875 + offset) % 1);
  return {
    id: idx,
    left: `${(frac(0.13) * 100).toFixed(2)}vw`,
    animationDelay: `-${(frac(0.37) * 6).toFixed(2)}s`,
    opacity: Number((0.4 + frac(0.53) * 0.45).toFixed(2)),
    scale: Number((0.55 + frac(0.71) * 0.75).toFixed(2)),
    baseDuration: 8.5 + frac(0.89) * 6
  };
});

const AppContent = () => {
  // Scene names: start, intro, envelope, confession, yes, wait
  const [scene, setScene] = useState('start');
  const [yesStep, setYesStep] = useState('initial'); // 'initial', 'held', 'promised'
  const [introLineIdx, setIntroLineIdx] = useState(0);
  const [showIntroButtons, setShowIntroButtons] = useState(false);
  const [confessionLineIdx, setConfessionLineIdx] = useState(0);
  const [activeConfessionLines, setActiveConfessionLines] = useState([]);
  const [isLetterSkipped, setIsLetterSkipped] = useState(false);
  const [confessionPeak, setConfessionPeak] = useState(false);
  const [petalIntensity, setPetalIntensity] = useState(20);
  const [petalSpeed, setPetalSpeed] = useState(1);
  const [finalMessageVisible, setFinalMessageVisible] = useState(false);
  const [extraFinalMessage, setExtraFinalMessage] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  const { playBgm, playSfx } = useAudio();
  const idleTimer = useRef(null);
  const nextLineTimer = useRef(null);
  const letterRef = useRef(null);

  const handlePointerMove = useCallback((e) => {
    if (idleTimer.current) clearTimeout(idleTimer.current);
    if (scene !== 'start') {
      idleTimer.current = setTimeout(() => {
        setFinalMessageVisible(true);
      }, 12000);
    }

    const point = e.touches && e.touches[0] ? e.touches[0] : e;
    if (typeof point?.clientX === 'number' && typeof point?.clientY === 'number') {
      setMousePos({
        x: (point.clientX / window.innerWidth) * 100,
        y: (point.clientY / window.innerHeight) * 100
      });
    }
  }, [scene]);

  useEffect(() => {
    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handlePointerMove, { passive: true });
    window.addEventListener('click', handlePointerMove);
    return () => {
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('click', handlePointerMove);
      if (idleTimer.current) clearTimeout(idleTimer.current);
    };
  }, [handlePointerMove]);

  useEffect(() => {
    return () => {
      if (nextLineTimer.current) clearTimeout(nextLineTimer.current);
    };
  }, []);

  // Intro progress
  useEffect(() => {
    if (scene === 'intro') {
      if (introLineIdx < INTRO_SCRIPT.length) {
        const step = setTimeout(() => {
          setIntroLineIdx(idx => idx + 1);
        }, 2800);
        return () => clearTimeout(step);
      } else {
        const btnStep = setTimeout(() => setShowIntroButtons(true), 1000);
        return () => clearTimeout(btnStep);
      }
    }
  }, [scene, introLineIdx]);

  const handleEnter = () => {
    playSfx('sfx_click');
    playBgm();
    setScene('intro');
  };

  const handleOpenOption = () => {
    playSfx('sfx_click');
    playBgm();
    setScene('envelope');
  };

  const handleSealClick = () => {
    if (isOpening) return;
    setIsOpening(true);
    playSfx('sfx_click');
    setTimeout(() => playSfx('sfx_heartbeat'), 150);
    setTimeout(() => playSfx('sfx_paper'), 350);
    setTimeout(() => {
      setScene('confession');
      setConfessionLineIdx(0);
      setActiveConfessionLines([CONFESSION_SCRIPT[0]]);
      setIsLetterSkipped(false);
      setIsOpening(false);
    }, 1450);
  };

  // Auto-scroll the letter softly as new paragraphs appear
  useEffect(() => {
    if (letterRef.current) {
      letterRef.current.scrollTo({
        top: letterRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [activeConfessionLines]);

  useEffect(() => {
    if (!letterRef.current) return;
    const el = letterRef.current;
    const observer = new MutationObserver(() => {
      const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
      if (distanceFromBottom < 120) {
        el.scrollTop = el.scrollHeight;
      }
    });
    observer.observe(el, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [scene]);

  const triggerPeakEffect = useCallback(() => {
    setConfessionPeak(true);
    playBgm();
    playSfx('sfx_heartbeat', 0.25);
    setPetalIntensity(45);
    setTimeout(() => {
      setConfessionPeak(false);
      setPetalIntensity(24);
    }, 2200);
  }, [playBgm, playSfx]);

  const handleTypeComplete = useCallback(() => {
    if (isLetterSkipped) return;
    if (confessionLineIdx < CONFESSION_SCRIPT.length - 1) {
      if (nextLineTimer.current) clearTimeout(nextLineTimer.current);
      nextLineTimer.current = setTimeout(() => {
        const nextIdx = confessionLineIdx + 1;
        const nextLine = CONFESSION_SCRIPT[nextIdx];
        setConfessionLineIdx(nextIdx);
        setActiveConfessionLines(prev => [...prev, nextLine]);

        if (nextLine.includes("I genuinely like you")) {
          triggerPeakEffect();
        }
      }, 380);
    }
  }, [confessionLineIdx, isLetterSkipped, triggerPeakEffect]);

  const handleRevealAll = () => {
    if (nextLineTimer.current) clearTimeout(nextLineTimer.current);
    playSfx('sfx_paper');
    setIsLetterSkipped(true);
    setActiveConfessionLines([...CONFESSION_SCRIPT]);
    setConfessionLineIdx(CONFESSION_SCRIPT.length - 1);
  };

  const handleYes = () => {
    playSfx('sfx_chime');
    playBgm();
    setScene('yes');
    setPetalIntensity(36);
  };

  const handleHoldHand = () => {
    playSfx('sfx_heartbeat');
    setYesStep('held');
    setConfessionPeak(true);
    setTimeout(() => {
      setConfessionPeak(false);
    }, 2200);
    setTimeout(() => setExtraFinalMessage(true), 4500);
  };

  const handleTime = () => {
    playSfx('sfx_click');
    playBgm();
    setScene('wait');
    setPetalSpeed(0.65);
  };

  const handleOpenLanterns = () => {
    playSfx('sfx_chime', 0.45);
    playBgm();
    setScene('lanterns');
  };

  const handleBackToKeepsake = () => {
    playSfx('sfx_click');
    setScene('yes');
    setYesStep('held');
  };

  const petals = useMemo(() => {
    return PETAL_POOL.slice(0, petalIntensity).map((p) => ({
      ...p,
      animationDuration: `${(p.baseDuration / petalSpeed).toFixed(2)}s`
    }));
  }, [petalIntensity, petalSpeed]);

  const getParagraphClass = (line) => {
    if (line === "Hello Baby,") return "letter-greeting";
    if (line === "With sincerity,") return "letter-closing";
    if (line === "Dash") return "letter-signature";
    if (line.includes("I genuinely like you for who you are")) {
      return "letter-paragraph accent-line";
    }
    return "letter-paragraph";
  };

  return (
    <div className={`app-main ${scene === 'lanterns' ? 'twilight-sky' : yesStep === 'held' ? 'warm-peach' : ''}`}>
      <CursorTrail />
      <ParticleBackground
        count={scene === 'lanterns' ? 22 : 42}
        color={scene === 'lanterns' ? 'rgba(255, 224, 168, 0.5)' : 'rgba(255, 183, 197, 0.5)'}
      />

      {scene !== 'lanterns' && (
        <div
          className={`glow-breathing ${confessionPeak ? 'pulse-active' : ''}`}
          style={{ '--mouse-x': `${mousePos.x}%`, '--mouse-y': `${mousePos.y}%` }}
        />
      )}
      <div className="vignette" />
      <InstallPWA />

      {scene !== 'lanterns' && (
        <div className="petals-layer" aria-hidden="true" style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 5 }}>
          {petals.map((p) => (
            <div
              key={p.id}
              className="petal-fall"
              style={{
                left: p.left,
                animationDelay: p.animationDelay,
                animationDuration: p.animationDuration,
                opacity: p.opacity,
                transform: `scale(${p.scale})`
              }}
            />
          ))}
        </div>
      )}

      {scene === 'yes' && <SunriseHorizon warm={yesStep === 'held'} />}
      {scene === 'yes' && yesStep === 'held' && <Confetti count={55} />}
      {scene === 'wait' && <AmbientFireflies />}
      {scene === 'lanterns' && (
        <FloatingLanternSky onRelease={() => playSfx('sfx_chime', 0.28)} />
      )}

      {scene === 'start' && (
        <div className="scene-container fade-in">
          <div className="start-card">
            <h1 className="start-title">For You</h1>
            <div className="ornament-divider" aria-hidden="true">❦</div>
            <p className="start-subtitle">
              A quiet letter from across the miles — written gently, just for your heart.
            </p>
            <button type="button" className="bloom-cta" onClick={handleEnter}>
              Bloom
            </button>
            <p className="start-hint">♪ Best experienced with sound on</p>
          </div>
        </div>
      )}

      {scene === 'intro' && (
        <div className="scene-container">
          <div className="cinematic-text">
            {INTRO_SCRIPT.map((line, idx) => (
              idx <= introLineIdx && (
                <div
                  key={idx}
                  className="fade-line"
                  style={{ animation: 'fadeIn 1.8s forwards', marginBottom: '1.35rem', opacity: 0 }}
                >
                  {line}
                </div>
              )
            ))}
          </div>
          {showIntroButtons && (
            <div className="button-row fade-in" style={{ opacity: 0, animation: 'fadeIn 1s 0.4s forwards' }}>
              <button type="button" className="primary-choice" onClick={handleOpenOption}>
                💌 Open the letter
              </button>
            </div>
          )}
        </div>
      )}

      {scene === 'envelope' && (
        <div className="scene-container fade-in">
          <div className="envelope-stage">
            <div
              role="button"
              tabIndex={0}
              aria-label="Open sealed letter"
              className={`envelope-wrapper ${isOpening ? 'opening' : ''}`}
              onClick={handleSealClick}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleSealClick();
                }
              }}
            >
              <div className="envelope">
                <div className="envelope-bg" />
                <div className="envelope-flap" />
                <div className={`seal-rose ${isOpening ? 'breaking' : ''}`}>❤</div>
                <span className="envelope-label">For Baby</span>
              </div>
            </div>
            <p className="envelope-prompt">Tap the wax seal to unseal</p>
          </div>
        </div>
      )}

      {scene === 'confession' && (
        <div className="scene-container fade-in">
          <div className={`letter-unfold ${confessionPeak ? 'pulse-impact' : ''}`}>
            <div className="letter-header">
              <span className="letter-postmark">Jan — Nov • Across the Miles</span>
              <span className="letter-seal-mini" aria-hidden="true">❤</span>
            </div>

            <div ref={letterRef} className="letter-scroll-area">
              <div className="letter-body">
                {activeConfessionLines.map((line, idx) =>
                  isLetterSkipped ? (
                    <div key={idx} className={getParagraphClass(line)}>
                      {line}
                    </div>
                  ) : (
                    <TypewriterText
                      key={idx}
                      text={line}
                      speed={32}
                      onComplete={idx === confessionLineIdx ? handleTypeComplete : null}
                      className={getParagraphClass(line)}
                    />
                  )
                )}
              </div>
            </div>

            <div className="letter-footer-actions">
              {confessionLineIdx < CONFESSION_SCRIPT.length - 1 ? (
                <button
                  type="button"
                  className="skip-typing-btn"
                  onClick={handleRevealAll}
                >
                  Reveal full letter ›
                </button>
              ) : (
                <div className="button-row fade-in" style={{ opacity: 0, animation: 'fadeIn 1.2s forwards' }}>
                  <button type="button" className="primary-choice" onClick={handleYes}>
                    💖 Yes... I feel it too
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {scene === 'yes' && (
        <div className="scene-container fade-in">
          <div className="response-card">
            {yesStep === 'initial' ? (
              <>
                <TwinStarsArc united={false} />
                <div className="response-line highlight fade-line">
                  You just made everything feel brighter…
                </div>
                <div className="response-line fade-line" style={{ animationDelay: '1.4s' }}>
                  Like the sky turning pink before sunrise.
                </div>
                <div className="response-line fade-line" style={{ animationDelay: '2.8s' }}>
                  I promise I won’t rush this.
                </div>
                <div className="response-line fade-line" style={{ animationDelay: '4.2s' }}>
                  I just want something soft and genuine — growing slowly with you.
                </div>
                <div className="response-line fade-line" style={{ animationDelay: '5.6s' }}>
                  Would it be okay if I gently pursue you…
                </div>
                <div className="response-line fade-line" style={{ animationDelay: '7s' }}>
                  and see where this could lead us?
                </div>

                <div className="button-row fade-in" style={{ opacity: 0, animation: 'fadeIn 1.3s 8.2s forwards' }}>
                  <button type="button" className="primary-choice" onClick={handleHoldHand}>
                    💖 Yes, I’d like that
                  </button>
                  <button type="button" onClick={handleTime}>
                    🌙 I need a little time
                  </button>
                </div>
              </>
            ) : yesStep === 'held' ? (
              <>
                <TwinStarsArc united={true} />
                <div className="response-line fade-line">
                  My heart feels so full right now…
                </div>
                <div className="response-line fade-line" style={{ animationDelay: '1.2s' }}>
                  Thank you for being you.
                </div>
                <div className="response-line fade-line" style={{ animationDelay: '2.3s' }}>
                  Let’s take this one gentle step at a time, together.
                </div>
                <div className="response-line highlight fade-line" style={{ marginTop: '0.6rem', animationDelay: '3.1s' }}>
                  I’m so happy it’s you.
                </div>
                <KeepsakePolaroid />
                <div className="lantern-cta-row fade-line" style={{ animationDelay: '4.6s' }}>
                  <button
                    type="button"
                    className="lantern-cta-btn"
                    onClick={handleOpenLanterns}
                  >
                    🏮 Release Our Lanterns
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="pinky-icon" aria-hidden="true">🤙</div>
                <div className="response-line fade-line">Then it’s a promise.</div>
                <div className="response-line fade-line">No rushing.</div>
                <div className="response-line fade-line">Just something real.</div>
                {extraFinalMessage && (
                  <div className="response-line highlight fade-line" style={{ marginTop: '1rem' }}>
                    I’m glad it’s you.
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {scene === 'wait' && (
        <div className="scene-container fade-in">
          <div className="response-card">
            <OpeningSakuraBlossom />
            <div className="response-line highlight fade-line">That’s completely okay…</div>
            <div className="response-line fade-line" style={{ animationDelay: '1.5s' }}>
              Even blossoms take time before they fully open.
            </div>
            <div className="response-line fade-line" style={{ animationDelay: '3s' }}>
              Your comfort means far more to me than any rushed answer.
            </div>
            <div className="response-line fade-line" style={{ animationDelay: '4.5s' }}>
              I’ll stay patient right here — softly.
            </div>
          </div>
        </div>
      )}

      {scene === 'lanterns' && (
        <div className="scene-container lantern-scene-container fade-in">
          <div className="lantern-poetry">
            <h2 className="lantern-title fade-line">Under the same sky,</h2>
            <p className="lantern-subtitle fade-line" style={{ animationDelay: '1.4s' }}>
              until the day we finally meet.
            </p>
          </div>

          <div className="lantern-footer fade-line" style={{ animationDelay: '2.6s' }}>
            <p className="lantern-tap-prompt">✦ Tap anywhere to release a lantern ✦</p>
            <button
              type="button"
              className="lantern-back-btn"
              onClick={handleBackToKeepsake}
            >
              ← Back to keepsake
            </button>
          </div>
        </div>
      )}

      {finalMessageVisible && scene !== 'confession' && scene !== 'lanterns' && !(scene === 'yes' && yesStep === 'held') && (
        <div className="final-glow-text">
          No matter what… I’m glad I told you.
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AudioProvider>
      <AppContent />
    </AudioProvider>
  );
}
