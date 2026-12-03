'use strict';
/* Instalacja PWA i aktualizacje w tle. Na komputerze (file://) wszystko
   jest pomijane, więc wersja Electron działa bez zmian. */

(function () {
  'use strict';

  const standalone = window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;
  if (standalone) document.documentElement.classList.add('standalone');

  const APP_VERSION = '1.0.0';
  const installBtn = document.getElementById('installBtn');
  const isDesktop = location.protocol === 'file:' ||
    !!(window.StoreIO && window.StoreIO.isDesktop);

  const ua = navigator.userAgent || '';
  const isIOS = /iPhone|iPad|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isMobileViewport = () => window.matchMedia('(max-width: 900px)').matches;

  let deferredPrompt = null;

  function showIosInstallHelp() {
    if (window.UI) {
      window.UI.confirm({
        title: 'Zainstaluj OGARNIJSIE',
        text: 'W Safari dotknij przycisku Udostępnij (kwadrat ze strzałką), a następnie wybierz „Dodaj do ekranu początkowego”. Aplikacja pojawi się na ekranie głównym iPhone’a.',
        okText: 'Rozumiem',
        cancelText: 'Później',
        danger: false
      });
    }
  }

  if (!isDesktop && isIOS && !standalone && isMobileViewport() && installBtn) {
    installBtn.hidden = false;
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (installBtn && !standalone && isMobileViewport()) installBtn.hidden = false;
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    if (installBtn) installBtn.hidden = true;
    if (window.UI) window.UI.toast('OGARNIJSIE zainstalowane na ekranie głównym.');
  });

  async function install() {
    if (isIOS) {
      showIosInstallHelp();
      return 'ios-instructions';
    }

    if (!deferredPrompt) {
      if (window.UI) {
        window.UI.toast('Otwórz menu Chrome ⋮ i wybierz „Dodaj do ekranu głównego”.');
      }
      return 'unavailable';
    }

    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    deferredPrompt = null;
    if (installBtn) installBtn.hidden = true;
    return choice ? choice.outcome : 'dismissed';
  }

  if (installBtn) {
    installBtn.addEventListener('click', install);
    if (standalone) installBtn.hidden = true;
  }

  /* Service worker tylko na HTTPS i lokalnym podglądzie. Electron ładuje
     pliki przez file://, gdzie service worker nie jest potrzebny. */
  const canRegister = 'serviceWorker' in navigator && (
    location.protocol === 'https:' ||
    location.hostname === 'localhost' ||
    location.hostname === '127.0.0.1'
  );

  if (canRegister) {
    window.addEventListener('load', async () => {
      let registration = null;
      try {
        registration = await navigator.serviceWorker.register('./sw.js');
      } catch {
        return; /* brak service workera nie blokuje aplikacji - tylko offline */
      }

      /* Aktualizacja instaluje się w tle i obejmuje kolejne otwarcie
         aplikacji. Nowe pliki mają znacznik wersji, więc nie mieszają się
         ze starymi. */
      const checkUpdate = () => {
        if (document.visibilityState !== 'visible') return;
        registration.update().catch(() => {});
      };
      setTimeout(checkUpdate, 1500);
      document.addEventListener('visibilitychange', checkUpdate);
      window.addEventListener('online', checkUpdate);
    });
  }

  window.PWA = {
    install,
    version: APP_VERSION,
    get standalone() { return standalone; },
    get canInstall() { return !!deferredPrompt; },
    get ios() { return isIOS; }
  };
})();
