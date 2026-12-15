import { useEffect, useState } from 'react';
import { Download, RefreshCw, WifiOff, CheckCircle2, X } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';

const INSTALL_DISMISSED_KEY = 'panas_pwa_install_dismissed';

function isStandaloneMode() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

/**
 * Displays non-intrusive PWA status notifications:
 * install prompt, offline readiness, connectivity state, and update refresh.
 */
export default function PwaStatusBanner() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installDismissed, setInstallDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(INSTALL_DISMISSED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  );

  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      // Periodically check for updated builds while the app remains open.
      setInterval(() => {
        registration.update().catch(() => {});
      }, 60 * 60 * 1000);
    },
  });

  useEffect(() => {
    const handleBeforeInstall = (event) => {
      event.preventDefault();
      if (!isStandaloneMode()) {
        setInstallPrompt(event);
      }
    };

    const handleAppInstalled = () => {
      setInstallPrompt(null);
    };

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (!offlineReady) return;
    const timer = setTimeout(() => setOfflineReady(false), 5000);
    return () => clearTimeout(timer);
  }, [offlineReady, setOfflineReady]);

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  const dismissInstall = () => {
    setInstallDismissed(true);
    try {
      sessionStorage.setItem(INSTALL_DISMISSED_KEY, '1');
    } catch {
      // Ignore storage errors in restricted browsing modes.
    }
  };

  const showInstall = Boolean(installPrompt) && !installDismissed && !isStandaloneMode();

  if (!showInstall && !offlineReady && !needRefresh && isOnline) {
    return null;
  }

  return (
    <div className="pwa-toast-stack" role="region" aria-label="Estado de la aplicación">
      {!isOnline && (
        <div className="pwa-toast pwa-toast--warning" role="status">
          <WifiOff size={16} className="pwa-toast-icon" />
          <div className="pwa-toast-body">
            <strong>Sin conexión</strong>
            <span>Tus datos locales siguen disponibles.</span>
          </div>
        </div>
      )}

      {needRefresh && (
        <div className="pwa-toast" role="status">
          <RefreshCw size={16} className="pwa-toast-icon" />
          <div className="pwa-toast-body">
            <strong>Nueva versión disponible</strong>
            <span>Actualiza para ver las mejoras.</span>
          </div>
          <button
            type="button"
            className="btn btn-primary-pets btn-sm"
            onClick={() => updateServiceWorker(true)}
          >
            Actualizar
          </button>
          <button
            type="button"
            className="pwa-toast-close"
            aria-label="Cerrar aviso"
            onClick={() => setNeedRefresh(false)}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {offlineReady && !needRefresh && (
        <div className="pwa-toast" role="status">
          <CheckCircle2 size={16} className="pwa-toast-icon pwa-toast-icon--success" />
          <div className="pwa-toast-body">
            <strong>App lista sin conexión</strong>
            <span>Panas ya funciona en modo offline.</span>
          </div>
          <button
            type="button"
            className="pwa-toast-close"
            aria-label="Cerrar aviso"
            onClick={() => setOfflineReady(false)}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {showInstall && (
        <div className="pwa-toast" role="dialog" aria-label="Instalar Panas">
          <Download size={16} className="pwa-toast-icon" />
          <div className="pwa-toast-body">
            <strong>Instalar Panas</strong>
            <span>Úsala como app en tu dispositivo.</span>
          </div>
          <button
            type="button"
            className="btn btn-primary-pets btn-sm"
            onClick={handleInstall}
          >
            Instalar
          </button>
          <button
            type="button"
            className="pwa-toast-close"
            aria-label="Cerrar invitación para instalar"
            onClick={dismissInstall}
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
