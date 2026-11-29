import React, { useState, useEffect, useRef } from 'react';

const WISH_WORDS = [
  'Genuine',
  'Patient',
  'Someday',
  'One step at a time',
  'Sincere',
  'Across the miles',
  'Always',
  'Worth the wait'
];

const FIREFLIES = Array.from({ length: 18 }, (_, i) => {
  const frac = (offset) => ((i * 0.61803398875 + offset) % 1);
  return {
    id: i,
    left: `${(frac(0.11) * 90 + 5).toFixed(1)}%`,
    top: `${(frac(0.39) * 80 + 10).toFixed(1)}%`,
    delay: `${(frac(0.67) * 5).toFixed(2)}s`,
    duration: `${(4.5 + frac(0.83) * 4).toFixed(2)}s`,
    size: `${(3 + frac(0.23) * 4).toFixed(1)}px`
  };
});

/**
 * Soft golden-pink dawn rising gently from the bottom horizon.
 */
export const SunriseHorizon = ({ warm = false }) => (
  <div className={`sunrise-horizon ${warm ? 'sunrise-full' : ''}`} aria-hidden="true">
    <div className="sunrise-rays" />
    <div className="sunrise-orb" />
  </div>
);

/**
 * Two distant stars connected by a delicate dotted arc across the miles.
 * When `united` is true, both stars glide together into a warm center bloom.
 */
export const TwinStarsArc = ({ united = false }) => (
  <div className={`twin-stars-wrapper ${united ? 'is-united' : ''}`} aria-hidden="true">
    <svg
      className="twin-stars-svg"
      viewBox="0 0 320 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="arcGrad" x1="28" y1="74" x2="292" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ff9eb5" stopOpacity="0.25" />
          <stop offset="50%" stopColor="#d45d79" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ff9eb5" stopOpacity="0.25" />
        </linearGradient>
        <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="45%" stopColor="#ff9eb5" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#d45d79" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Delicate arched path across the miles */}
      <path
        className="stars-arc-path"
        d="M 32 76 Q 160 6 288 76"
        stroke="url(#arcGrad)"
        strokeWidth="1.6"
        strokeDasharray="4 6"
        strokeLinecap="round"
      />

      {/* Left Star (Dash) */}
      <g className="star-node star-left">
        <circle cx="0" cy="0" r="14" fill="url(#starGlow)" />
        <path
          d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6 Z"
          fill="#fff8fa"
        />
      </g>

      {/* Right Star (Baby) */}
      <g className="star-node star-right">
        <circle cx="0" cy="0" r="14" fill="url(#starGlow)" />
        <path
          d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6 Z"
          fill="#fff8fa"
        />
      </g>

      {/* Center heart-bloom when united */}
      <g className="star-union-bloom" transform="translate(160, 41)">
        <circle cx="0" cy="0" r="24" fill="url(#starGlow)" className="union-halo" />
        <path
          className="union-heart"
          d="M0 6.5 C-1.2 5.2 -7.5 0.6 -7.5 -3.2 C-7.5 -5.7 -5.5 -7.4 -3.2 -7.4 C-1.7 -7.4 -0.5 -6.5 0 -5.4 C0.5 -6.5 1.7 -7.4 3.2 -7.4 C5.5 -7.4 7.5 -5.7 7.5 -3.2 C7.5 0.6 1.2 5.2 0 6.5 Z"
          fill="#d45d79"
        />
      </g>
    </svg>
  </div>
);

/**
 * Vintage Polaroid keepsake that softly "develops" — tying into Ed Sheeran's "Photograph".
 */
export const KeepsakePolaroid = () => (
  <div className="polaroid-stage fade-line" style={{ animationDelay: '3.6s' }}>
    <div className="polaroid-frame">
      <div className="polaroid-photo">
        <div className="polaroid-sky" />
        <div className="polaroid-moon" />
        <svg
          className="polaroid-art"
          viewBox="0 0 220 140"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Soft rolling hills */}
          <path
            d="M0 118 Q 55 96 110 112 T 220 108 L 220 140 L 0 140 Z"
            fill="rgba(212, 93, 121, 0.22)"
          />
          <path
            d="M0 128 Q 70 112 140 124 T 220 120 L 220 140 L 0 140 Z"
            fill="rgba(158, 61, 87, 0.25)"
          />
          {/* Dotted light connecting two distant sparkles into a heart */}
          <path
            d="M 48 62 Q 110 20 172 62"
            stroke="rgba(255, 255, 255, 0.8)"
            strokeWidth="1.2"
            strokeDasharray="3 4"
          />
          <circle cx="48" cy="62" r="3" fill="#fff" />
          <circle cx="172" cy="62" r="3" fill="#fff" />
          <path
            d="M110 49 C108.5 47.4 101 42 101 37.5 C101 34.6 103.3 32.5 106 32.5 C107.8 32.5 109.3 33.6 110 35 C110.7 33.6 112.2 32.5 114 32.5 C116.7 32.5 119 34.6 119 37.5 C119 42 111.5 47.4 110 49 Z"
            fill="#fff5f7"
            opacity="0.92"
          />
        </svg>
        <span className="polaroid-stamp">Someday, in person</span>
        <div className="polaroid-develop-veil" />
      </div>
      <div className="polaroid-caption">
        <span>Reserved for our first photo together</span>
        <small>— Dash</small>
      </div>
    </div>
  </div>
);

/**
 * Interactive floating wish-lanterns / hearts layer.
 * Tapping or clicking anywhere releases a glowing rose-gold wish upward
 * without ever blocking scrolling or buttons.
 */
export const WishLanternLayer = ({ onRelease }) => {
  const [wishes, setWishes] = useState([]);
  const wishCounterRef = useRef(0);
  const onReleaseRef = useRef(onRelease);

  useEffect(() => {
    onReleaseRef.current = onRelease;
  }, [onRelease]);

  useEffect(() => {
    const timers = [];

    const handlePointerDown = (e) => {
      if (e.target && e.target.closest && e.target.closest('button, .pwa-toast')) return;

      const x = e.clientX;
      const y = e.clientY;
      if (typeof x !== 'number' || typeof y !== 'number') return;

      const id = ++wishCounterRef.current;
      const word = WISH_WORDS[(id - 1) % WISH_WORDS.length];
      const driftX = ((id * 37) % 64) - 32;

      setWishes((prev) => [...prev.slice(-14), { id, x, y, word, driftX }]);
      onReleaseRef.current?.();

      const timer = setTimeout(() => {
        setWishes((prev) => prev.filter((item) => item.id !== id));
      }, 4000);
      timers.push(timer);
    };

    window.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      timers.forEach((t) => clearTimeout(t));
    };
  }, []);

  return (
    <div className="wish-tap-overlay" aria-hidden="true">
      {wishes.map((w) => (
        <div
          key={w.id}
          className="wish-lantern"
          style={{
            left: `${w.x}px`,
            top: `${w.y}px`,
            '--drift-x': `${w.driftX}px`
          }}
        >
          <span className="wish-heart">❤</span>
          <span className="wish-word">{w.word}</span>
        </div>
      ))}
    </div>
  );
};

/**
 * Ambient warm fireflies layer (render directly under .app-main).
 */
export const AmbientFireflies = () => (
  <div className="fireflies-layer" aria-hidden="true">
    {FIREFLIES.map((f) => (
      <span
        key={f.id}
        className="firefly-dot"
        style={{
          left: f.left,
          top: f.top,
          width: f.size,
          height: f.size,
          animationDelay: f.delay,
          animationDuration: f.duration
        }}
      />
    ))}
  </div>
);

/**
 * Gently opening SVG sakura blossom for the "I need a little time" path.
 */
export const OpeningSakuraBlossom = () => (
  <div className="sakura-bloom-wrap" aria-hidden="true">
    <svg
      className="sakura-bloom-svg"
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id="petalGrad" cx="50%" cy="70%" r="70%">
          <stop offset="0%" stopColor="#ff9eb5" />
          <stop offset="65%" stopColor="#ffd6e0" />
          <stop offset="100%" stopColor="#fff7f9" />
        </radialGradient>
      </defs>
      <g transform="translate(60, 60)">
        {[0, 72, 144, 216, 288].map((angle, idx) => (
          <g key={angle} transform={`rotate(${angle})`}>
            <path
              className={`sakura-petal-blade blade-${idx}`}
              d="M 0 0 C -13 -14 -16 -36 -4 -44 L 0 -38 L 4 -44 C 16 -36 13 -14 0 0 Z"
              fill="url(#petalGrad)"
              stroke="rgba(212, 93, 121, 0.28)"
              strokeWidth="0.9"
            />
          </g>
        ))}
        <circle className="sakura-core" cx="0" cy="0" r="7" fill="#f7b2c4" />
        <circle cx="0" cy="0" r="3.5" fill="#ffe599" />
      </g>
    </svg>
  </div>
);

const LANTERN_WISHES = [
  'Someday, in person',
  'Patient across the miles',
  'Genuine',
  'One step at a time',
  'Under the same sky',
  'Sincere',
  'Worth the wait',
  'Dash ❤ Baby'
];

const TWILIGHT_STARS = Array.from({ length: 38 }, (_, i) => {
  const frac = (offset) => ((i * 0.61803398875 + offset) % 1);
  return {
    id: i,
    left: `${(frac(0.07) * 96 + 2).toFixed(1)}%`,
    top: `${(frac(0.29) * 64 + 2).toFixed(1)}%`,
    size: `${(1.4 + frac(0.51) * 2.2).toFixed(1)}px`,
    delay: `${(frac(0.73) * 4.5).toFixed(2)}s`,
    duration: `${(2.4 + frac(0.89) * 3.2).toFixed(2)}s`
  };
});

const AMBIENT_LANTERNS = Array.from({ length: 18 }, (_, i) => {
  const frac = (offset) => ((i * 0.61803398875 + offset) % 1);
  const depth = i < 7 ? 'far' : i < 14 ? 'mid' : 'near';
  const width = depth === 'far' ? 24 + frac(0.19) * 8 : depth === 'mid' ? 36 + frac(0.19) * 10 : 50 + frac(0.19) * 12;
  const duration = depth === 'far' ? 21 + frac(0.41) * 7 : depth === 'mid' ? 15 + frac(0.41) * 5 : 11.5 + frac(0.41) * 4;
  return {
    id: i,
    depth,
    left: `${(frac(0.13) * 90 + 5).toFixed(1)}%`,
    width: `${width.toFixed(0)}px`,
    duration: `${duration.toFixed(2)}s`,
    delay: `-${(frac(0.67) * duration).toFixed(2)}s`,
    sway: `${((frac(0.83) - 0.5) * 70).toFixed(0)}px`,
    tilt: `${((frac(0.59) - 0.5) * 10).toFixed(1)}deg`,
    flickerDelay: `${(frac(0.31) * 2.5).toFixed(2)}s`
  };
});

const SkyLanternSvg = ({ idPrefix, flickerDelay = '0s' }) => (
  <svg
    className="lantern-svg"
    viewBox="0 0 60 82"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id={`${idPrefix}-paper`} cx="50%" cy="72%" r="68%">
        <stop offset="0%" stopColor="#fff9e6" />
        <stop offset="28%" stopColor="#ffd480" />
        <stop offset="68%" stopColor="#f59656" />
        <stop offset="100%" stopColor="#c95b4e" />
      </radialGradient>
      <radialGradient id={`${idPrefix}-core`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
        <stop offset="55%" stopColor="#ffe599" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#ff9f5a" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Paper lantern body */}
    <path
      d="M 16 12 Q 30 4 44 12 L 50 48 Q 48 61 38 66 L 22 66 Q 12 61 10 48 Z"
      fill={`url(#${idPrefix}-paper)`}
      stroke="rgba(255, 226, 173, 0.45)"
      strokeWidth="0.9"
    />

    {/* Subtle paper ribs */}
    <path
      d="M 24 8 Q 20 37 24 65 M 36 8 Q 40 37 36 65"
      stroke="rgba(165, 62, 42, 0.22)"
      strokeWidth="0.8"
      fill="none"
    />

    {/* Bottom rim */}
    <ellipse cx="30" cy="66" rx="9" ry="2.6" fill="#7a3228" opacity="0.7" />
    <ellipse cx="30" cy="65.5" rx="7.2" ry="2" fill="#ffe194" opacity="0.85" />

    {/* Inner flickering candle glow */}
    <circle
      className="lantern-flame-glow"
      cx="30"
      cy="58"
      r="11"
      fill={`url(#${idPrefix}-core)`}
      style={{ animationDelay: flickerDelay }}
    />
    <path
      className="lantern-flame"
      d="M 30 53 Q 33 58 30 62 Q 27 58 30 53 Z"
      fill="#fffef5"
      style={{ animationDelay: flickerDelay }}
    />
  </svg>
);

/**
 * Full-screen romantic twilight floating lantern sky finale.
 * Features twinkling stars, multi-depth ambient glowing paper lanterns,
 * and tap-anywhere interactive lantern release.
 */
export const FloatingLanternSky = ({ onRelease }) => {
  const [releasedLanterns, setReleasedLanterns] = useState([]);
  const counterRef = useRef(0);
  const onReleaseRef = useRef(onRelease);

  useEffect(() => {
    onReleaseRef.current = onRelease;
  }, [onRelease]);

  useEffect(() => {
    const timers = [];

    const handlePointerDown = (e) => {
      if (e.target && e.target.closest && e.target.closest('button, .pwa-toast')) return;

      const x = e.clientX;
      const y = e.clientY;
      if (typeof x !== 'number' || typeof y !== 'number') return;

      const id = ++counterRef.current;
      const wish = LANTERN_WISHES[(id - 1) % LANTERN_WISHES.length];
      const sway = ((id * 41) % 80) - 40;

      setReleasedLanterns((prev) => [
        ...prev.slice(-14),
        { id, x, y, wish, sway }
      ]);
      onReleaseRef.current?.();

      const timer = setTimeout(() => {
        setReleasedLanterns((prev) => prev.filter((item) => item.id !== id));
      }, 9200);
      timers.push(timer);
    };

    window.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      timers.forEach((t) => clearTimeout(t));
    };
  }, []);

  return (
    <div className="lantern-sky-backdrop" aria-hidden="true">
      {/* Subtle dusk glow at bottom horizon */}
      <div className="lantern-dusk-horizon" />

      {/* Twinkling twilight stars */}
      <div className="twilight-stars">
        {TWILIGHT_STARS.map((s) => (
          <span
            key={s.id}
            className="twilight-star"
            style={{
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              animationDelay: s.delay,
              animationDuration: s.duration
            }}
          />
        ))}
      </div>

      {/* Multi-depth ambient sky lanterns */}
      <div className="ambient-lanterns-layer">
        {AMBIENT_LANTERNS.map((l) => (
          <div
            key={l.id}
            className={`sky-lantern depth-${l.depth}`}
            style={{
              left: l.left,
              width: l.width,
              animationDuration: l.duration,
              animationDelay: l.delay,
              '--lantern-sway': l.sway,
              '--lantern-tilt': l.tilt
            }}
          >
            <SkyLanternSvg idPrefix={`amb-${l.id}`} flickerDelay={l.flickerDelay} />
          </div>
        ))}
      </div>

      {/* User-released interactive sky lanterns */}
      <div className="released-lanterns-layer">
        {releasedLanterns.map((item) => (
          <div
            key={item.id}
            className="released-lantern"
            style={{
              left: `${item.x}px`,
              top: `${item.y}px`,
              '--lantern-sway': `${item.sway}px`
            }}
          >
            <div className="released-lantern-body">
              <SkyLanternSvg idPrefix={`usr-${item.id}`} />
            </div>
            <span className="released-lantern-wish">{item.wish}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
