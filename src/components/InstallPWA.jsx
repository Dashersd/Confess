import React, { useState, useEffect } from 'react';

const DISMISS_KEY = 'pwa-install-toast-dismissed';

const isStandaloneApp = () => {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
};

const isIosSafari = () => {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent || '';
  const isIos = /iPad|iPhone|iPod/.test(ua);
  const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
  return isIos && isSafari;
};

const wasDismissed = () => {
  try {
    return sessionStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return false;
  }
};

const InstallPWA = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(() =>
    typeof window !== 'undefined' ? window.__deferredPwaPrompt || null : null
  );
  const [isInstalled, setIsInstalled] = useState(() => isStandaloneApp());
  const [toastMode, setToastMode] = useState(() => {
    if (isStandaloneApp() || wasDismissed()) return null;
    if (typeof window !== 'undefined' && window.__deferredPwaPrompt) return 'prompt';
    return null;
  });
  const [isClosing, setIsClosing] = useState(false);

  const dismissToast = (remember = true) => {
    setIsClosing(true);
    if (remember) {
      try {
        sessionStorage.setItem(DISMISS_KEY, '1');
      } catch {
        // Ignore storage restrictions
      }
    }
    setTimeout(() => {
      setToastMode(null);
      setIsClosing(false);
    }, 300);
  };

  useEffect(() => {
    if (isInstalled) return;

    const dismissed = wasDismissed();

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      window.__deferredPwaPrompt = e;
      setDeferredPrompt(e);
      if (!dismissed) {
        setIsClosing(false);
        setToastMode('prompt');
      }
    };

    const handleAppInstalled = () => {
      window.__deferredPwaPrompt = null;
      setDeferredPrompt(null);
      setIsInstalled(true);
      setIsClosing(false);
      setToastMode('installed');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    let iosTimer = null;
    if (!dismissed && isIosSafari()) {
      iosTimer = setTimeout(() => {
        setToastMode((prev) => prev || 'ios');
      }, 2500);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      if (iosTimer) clearTimeout(iosTimer);
    };
  }, [isInstalled]);

  // Auto-hide confirmation or info toasts cleanly
  useEffect(() => {
    if (toastMode !== 'installed' && toastMode !== 'manual') return;
    const hideTimer = setTimeout(() => {
      dismissToast(toastMode === 'installed');
    }, 4500);
    return () => clearTimeout(hideTimer);
  }, [toastMode]);

  const handleInstallClick = async () => {
    const promptEvent = deferredPrompt || window.__deferredPwaPrompt;

    if (promptEvent) {
      try {
        await promptEvent.prompt();
        const { outcome } = await promptEvent.userChoice;
        window.__deferredPwaPrompt = null;
        setDeferredPrompt(null);

        if (outcome === 'accepted') {
          setIsInstalled(true);
          setIsClosing(false);
          setToastMode('installed');
        } else {
          dismissToast(true);
        }
        return;
      } catch {
        window.__deferredPwaPrompt = null;
        setDeferredPrompt(null);
      }
    }

    setIsClosing(false);
    setToastMode(isIosSafari() ? 'ios' : 'manual');
  };

  return (
    <>
      {!isInstalled && (
        <button
          type="button"
          onClick={handleInstallClick}
          className="pwa-corner-btn fade-in"
          aria-label="Install app"
          title="Install App"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          <span>Install App</span>
        </button>
      )}

      {toastMode && (
        <div
          role="status"
          aria-live="polite"
          className={`pwa-toast ${isClosing ? 'pwa-toast-exit' : 'pwa-toast-enter'}`}
        >
          <div className="pwa-toast-icon" aria-hidden="true">
            {toastMode === 'installed' ? '💖' : '💌'}
          </div>

          <div className="pwa-toast-content">
            {toastMode === 'installed' ? (
              <>
                <strong className="pwa-toast-title">Saved to your home screen</strong>
                <span className="pwa-toast-desc">You can revisit this letter anytime.</span>
              </>
            ) : toastMode === 'ios' ? (
              <>
                <strong className="pwa-toast-title">Keep this letter close</strong>
                <span className="pwa-toast-desc">
                  Tap <strong>Share</strong> then <strong>Add to Home Screen</strong>.
                </span>
              </>
            ) : toastMode === 'manual' ? (
              <>
                <strong className="pwa-toast-title">Save as an app</strong>
                <span className="pwa-toast-desc">
                  Click the install icon in your browser address bar or menu to install.
                </span>
              </>
            ) : (
              <>
                <strong className="pwa-toast-title">Keep this letter close</strong>
                <span className="pwa-toast-desc">Install as an app to revisit anytime.</span>
              </>
            )}
          </div>

          <div className="pwa-toast-actions">
            {toastMode === 'prompt' && (
              <button
                type="button"
                className="pwa-toast-install"
                onClick={handleInstallClick}
              >
                Install
              </button>
            )}
            <button
              type="button"
              className="pwa-toast-close"
              onClick={() => dismissToast(true)}
              aria-label="Dismiss install notification"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default InstallPWA;
