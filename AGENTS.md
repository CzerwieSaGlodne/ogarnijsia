# AGENTS.md — OGARNIJSIE

Ten plik jest przewodnikiem dla osób i agentów pracujących nad OGARNIJSIE.
Opisuje, jak działa projekt, gdzie szukać kodu i o czym pamiętać przed
publikacją nowej wersji.

## Czym jest OGARNIJSIE

OGARNIJSIE to prosta aplikacja do tablic z zadaniami w stylu Trello:
tablice → listy → karty → checklisty. Interfejs jest po polsku, a projekt
rozwijany jest bez frameworków i bez etapu budowania.

To **niezależna wersja dla Julki**, oparta na OGARNIACZU 1.5.0. Ma własną
nazwę, ikonę, instalator, identyfikator aplikacji i folder danych. Może
współistnieć z OGARNIACZEM, ale nie może z nim mieszać danych.

Aplikacja działa w dwóch wersjach:

- **desktop** — Electron, dane w `%APPDATA%\OGARNIJSIE\data.json`;
- **iPhone/PWA** — GitHub Pages, dane w `localStorage` Safari,
  instalowana przez **Udostępnij → Dodaj do ekranu początkowego**.

Wersja mobilna: **https://czerwiesaglodne.github.io/ogarnijsia/**

## Bezwzględna izolacja

Pracuj wyłącznie w:

```
C:\Users\Natalia\Documents\TO DO LIST DLA JULKI
```

Nie wolno zmieniać:

- `C:\Users\Natalia\Documents\TO DO LIST`,
- `%APPDATA%\OGARNIACZ`,
- repozytorium `CzerwieSaGlodne/ogarniacz`,
- danych, kopii i ustawień synchronizacji OGARNIACZA.

Oryginał można tylko czytać. Do testów używaj tymczasowego folderu danych:

```powershell
$env:OGARNIJSIE_DATA_DIR="$env:TEMP\ogarnijsia-test"
npm start
```

Nie kopiuj do repozytorium `data.json`, kopii `kopia-przed-*.json`,
`window.json`, `sync-settings.json`, `node_modules` ani `release`.

## Szybki start

```powershell
npm install
npm start        # uruchomienie wersji desktopowej
npm run dist     # zbudowanie instalatora Windows do folderu release/
```

Nie ma serwera deweloperskiego ani hot reloadu. Po zmianie plików w `src/`
wystarczy odświeżyć okno Electrona (`Ctrl+R`).

Instalator to **tylko NSIS** (`OGARNIJSIE-Setup-1.0.0.exe`). Wersja portable
została celowo usunięta.

## Architektura

Kod jest zwykłym JavaScriptem ładowanym przez `<script>` w `src/index.html`.
Każdy moduł wystawia jeden globalny obiekt (np. `window.Store`,
`window.Board`) i używa IIFE. Nie ma importów, bundlera ani transpilacji.

Przepływ danych:

1. `Store` trzyma cały stan aplikacji i wykonuje operacje na tablicach.
2. Po każdej zmianie `Store` emituje zdarzenie, a widoki (`Sidebar`,
   `Board`, `Card`) przerysowują się.
3. `StoreIO` zapisuje stan: przez IPC do pliku w Electronie albo do
   `localStorage` w przeglądarce/PWA.
4. `SyncCore` dokłada znaczniki czasu i scala zmiany między urządzeniami.
5. `SyncApp` obsługuje panel synchronizacji przez Tailscale.

Widoki nie powinny same zapisywać danych — wszystkie zmiany przechodzą
przez `window.Store`.

## Ważne pliki

```
electron/main.js          okno, menu, pasek tytułu, zapis data.json
electron/preload.js       bezpieczny mostek IPC (window.api)
electron/sync-server.js   lokalny serwer synchronizacji + Tailscale Serve
src/index.html            szkielet aplikacji, wersje plików w ?v=
src/css/themes.css        zmienne CSS wszystkich motywów, w tym --snow-color
src/css/app.css           wygląd desktopowy, warstwa śniegu
src/css/mobile.css        wygląd telefonu, dotyk, pełnoekranowa karta
src/js/seed.js            przykładowe tablice przy pierwszym uruchomieniu
src/js/storage.js         zapis/odczyt pliku lub localStorage
src/js/sync-core.js       scalanie zmian i metadane synchronizacji
src/js/store.js           model danych, motywy, emotki, operacje
src/js/ui.js              toasty, potwierdzenia, popovery, linkify
src/js/dnd.js             przeciąganie myszką i przytrzymaniem palca
src/js/sidebar.js         lista tablic, wyszukiwarka, menu tablic
src/js/board.js           listy, karty, checklisty na tablicy
src/js/card.js            okno karty, opis, kategorie, punktacja
src/js/sync.js            panel synchronizacji desktop/telefon
src/js/snow.js            delikatny śnieg w motywach świątecznych
src/js/app.js             start, motyw, kopie zapasowe, szuflada telefonu
src/js/pwa.js             instalacja PWA, iOS, service worker, aktualizacje
src/sw.js                 cache offline i wersja aplikacji
src/manifest.webmanifest  manifest PWA
src/assets/               logo i ikony PWA/iPhone
build/icon.png            ikona programu (płatek śniegu)
build/icon.ico            ikona instalatora i Windows
tools/make-icons.ps1      generator ikon
tools/make-ico.js         składanie plików PNG w ICO
INSTRUKCJA.md             instrukcja dla Natalii i Julki
```

## Konwencje kodu

- **Bez frameworków i bez build-stepu.** Dodawaj zwykłe pliki JS/CSS i
  podłączaj je w `src/index.html` oraz w `src/sw.js`.
- **CSP jest restrykcyjne.** Nie dodawaj zewnętrznych skryptów, stylów,
  fontów ani obrazków z internetu. Wszystkie zasoby muszą być lokalne.
- **Tekst użytkownika zawsze przez `window.UI.esc()`** w `innerHTML`.
  Do opisów z linkami używaj `window.UI.linkify()`.
- **Polski interfejs.** Komunikaty, etykiety i potwierdzenia pisz po polsku,
  z poprawną odmianą (użyj `window.UI.plural`). Nazwy OGARNIJSIE nie odmieniaj
  w zdaniach — pisz np. „aplikacja OGARNIJSIE”.
- **Dane użytkownika są święte.** Nie usuwaj pól z `data.json`, nie zmieniaj
  znaczenia istniejących pól i nie nadpisuj danych bez kopii.
- **Zgodność wstecz.** Nowe pola w `repair()` w `store.js` muszą mieć
  bezpieczne wartości domyślne, żeby stare kopie JSON nadal się otwierały.
- **Mobile-first w dotyku.** Nowe elementy klikalne muszą mieć wygodny
  rozmiar na telefonie i nie mogą kolidować z gestami przewijania.
- **Bez `eval` i bez inline event handlerów.** CSP nie pozwala na
  `onclick=""` w HTML.
- **Izolacja danych.** Klucze localStorage zaczynają się od `ogarnijsia.`,
  a folder danych to `%APPDATA%\OGARNIJSIE`. Nie używaj `ogarniacz.*`.
  GitHub Pages dzieli jeden origin z OGARNIACZEM, dlatego service worker
  usuwa tylko cache z prefiksem `ogarnijsia-` — nigdy całej pamięci origin.

## Motywy i śnieg

Motywy to zestawy zmiennych CSS w `src/css/themes.css`, wybierane atrybutem
`data-theme` na `<html>`. Dostępne motywy:

| ID | Nazwa | Charakter |
|---|---|---|
| `pastel` | Pastelowy | pudrowy róż, błękit, mięta |
| `dark` | Ciemny | granat, fiolet, mięta |
| `cozy` | Cozy | szałwia, piasek, taupe |
| `christmas` | Świąteczny | krem, czerwień, choinka, złoto |
| `christmas-night` | Świąteczna noc | głęboka zieleń, złoto, ciepła czerwień |
| `christmas-snow` | Śnieżny | lód, błękit, czerwień, złoto |

Śnieg jest w `src/js/snow.js` i działa **tylko** w motywach:

- `christmas`,
- `christmas-night`,
- `christmas-snow`.

Zasady efektu:

- subtelnie: 12–16 płatków na telefonie, 24 na desktopie,
- powolne opadanie i delikatne kołysanie,
- `pointer-events: none`, brak przechwytywania kliknięć,
- warstwa pod modalami, menu i przygaszeniem,
- pauza przy `document.hidden` i przy `prefers-reduced-motion: reduce`,
- brak zewnętrznych assetów i ciężkich bibliotek.

Kolor płatków jest w zmiennej `--snow-color` w `themes.css`. Jeśli dodajesz
nowy motyw świąteczny, dopisz jego ID do `CHRISTMAS_THEMES` w `snow.js`
i ustaw dla niego `--snow-color`.

### Jak dodać nowy motyw

1. Dopisz wpis do `THEMES` w `src/js/store.js` (opcjonalnie `dark: true`).
2. Dodaj blok `[data-theme="id"]` w `src/css/themes.css` i ustaw **wszystkie**
   zmienne: tła, powierzchnie, tekst, akcenty, obramowania, cienie, kolory
   nagłówka oraz `--ok-*` i `--danger-*`.
3. Dodaj podgląd kolorów do `THEME_PREVIEW` w `src/js/board.js`.
4. Dopisz kolor paska stanu do `STATUS_COLOR` w `src/js/app.js`.
5. Jeśli motyw jest ciemny, ustaw `dark: true` we wpisie `THEMES`
   w `src/js/store.js` — `app.js` ustawi wtedy `color-scheme: dark`.
6. Dopisz kolory paska tytułu Windows do `TITLE_BAR_BY_THEME`
   w `electron/main.js`.
7. Jeśli motyw jest świąteczny, dodaj go do `CHRISTMAS_THEMES` w `snow.js`
   i ustaw `--snow-color`.
8. Zaktualizuj tabelę motywów w `README.md`.

Motyw nie może polegać tylko na `--accent` — sprawdź kontrast tekstu na
`--surface`, `--surface-2` i `--card-bg`, a także czytelność przygaszenia.

## Checklisty i emotki

Punktacja checklisty jest ustawiana na karcie (`marker`):

- `numeric` — `1. 2. 3.`
- `dash` — `–`
- `dot` — `•`
- `emoji` — jedna wybrana emotka dla wszystkich punktów
- `christmas` — **rotacja świątecznych emotek** dla kolejnych podpunktów

Listy emotek są w `src/js/store.js`:

- `EMOJIS` — ogólne emotki punktacji,
- `CHRISTMAS_EMOJIS` — świąteczne emotki i jednocześnie kolejność rotacji
  dla punktacji `christmas`.

Nową emotkę dodaj do odpowiedniej tablicy. Picker w `card.js` i menu karty
w `board.js` same ją pokażą.

Nie usuwaj istniejących motywów ani emotek — użytkownicy mogą ich używać.

## Dane i synchronizacja

- Desktop: `C:\Users\<użytkownik>\AppData\Roaming\OGARNIJSIE\data.json`
  (albo folder wskazany przez `OGARNIJSIE_DATA_DIR` podczas testów).
- Mobile/PWA: `localStorage` Safari, klucze `ogarnijsia.*`.
- Synchronizacja: Tailscale + lokalny serwer Electrona; dane nie idą do
  chmury. Telefon synchronizuje się tylko, gdy aplikacja jest otwarta.
- Przed migracją lub zastąpieniem danych komputer zapisuje kopię
  `kopia-przed-….json`.

Nowa aplikacja ma osobny `appId` (`com.natalia.ogarnijsia`), osobny
`userData` (`OGARNIJSIE`), osobny token, `serverId` i `sync-settings.json`.
Nie może czytać ani pisać danych OGARNIACZA.

Mechanizm synchronizacji:

- serwer HTTP nasłuchuje wyłącznie na `127.0.0.1`,
- Tailscale Serve wystawia go jako HTTPS `https://<nazwa>.<tailnet>.ts.net`,
- telefon łączy się z tym adresem i wysyła pełny, scalony stan,
- konflikty scala `SyncCore` na podstawie znaczników czasu i usunięć.

**Uwaga:** na jednym komputerze nie włączaj jednocześnie synchronizacji
OGARNIACZA i OGARNIJSIE. Tailscale Serve mapuje jeden root na jeden port.
Na komputerze Julki działa tylko OGARNIJSIE, więc to nie problem.

`ALLOWED_ORIGINS` w `electron/sync-server.js` musi zawierać origin PWA.
Dla `https://czerwiesaglodne.github.io/ogarnijsia/` origin to
`https://czerwiesaglodne.github.io` (bez ścieżki). Jeśli aplikacja trafi na
inne konto lub własną domenę, dopisz dokładny origin i opisz to w instrukcji.

### iPhone

- Instalacja tylko przez **Safari**: Udostępnij → Dodaj do ekranu początkowego.
- Chrome na iOS nie instaluje PWA.
- `pwa.js` pokazuje na iOS przycisk „Zainstaluj aplikację” i instrukcję
  Safari; nie polega na `beforeinstallprompt`, bo go tam nie ma.
- Telefon i komputer muszą być w tym samym tailnecie Tailscale.
- Tailscale musi być włączony na obu urządzeniach; na iPhonie VPN.
- Telefon synchronizuje się, gdy aplikacja jest otwarta; po dłuższej przerwie
  otwórz ją i poczekaj na synchronizację.
- Testuj układ przy 428×926 CSS px (iPhone 13 Pro Max) i 390×844.

## Instalator i ikona

- `package.json` → `build.win.target` zawiera tylko `nsis` x64.
- `productName` i `shortcutName`: `OGARNIJSIE`.
- `appId`: `com.natalia.ogarnijsia`.
- `artifactName`: `OGARNIJSIE-Setup-${version}.${ext}`.
- Instalator jest per-machine, z możliwością wyboru folderu, skrótami na
  pulpicie i w Menu Start.
- Ikona instalatora, odinstalowywacza i nagłówka: `build/icon.ico`.

Ikona to ciemnozielony kafel z lodowym płatkiem śniegu, złotym środkiem
i drobnym czerwonym akcentem. Jest wyraźnie inna od kota OGARNIACZA.

Regeneracja ikon:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tools\make-icons.ps1
```

Skrypt tworzy `build/icon.png`, `build/icon.ico` (16–256 px), ikony PWA
(192, 512, maskable) i `apple-touch-icon-180.png`. Nie pobiera niczego
z internetu.

## Wersjonowanie i publikacja

Aktualna wersja: **1.0.0**.

Przy każdym wydaniu zmień **wszystkie** miejsca:

1. `package.json` → `version`,
2. `package-lock.json` → `version` na początku i w `packages[""]`,
3. `src/index.html` → `<meta name="ogarnijsia-version">` oraz **każde**
   `?v=...` przy CSS i JS,
4. `src/sw.js` → `APP_VERSION` i `CACHE_NAME`,
5. `src/js/pwa.js` → `APP_VERSION`,
6. `README.md`, `AGENTS.md` i `INSTRUKCJA.md`, jeśli opisują wersję.

Publikacja mobilna:

- nowe publiczne repo GitHub: `CzerwieSaGlodne/ogarnijsia`,
- workflow `.github/workflows/deploy.yml` wysyła folder `src/` na GitHub Pages,
- URL: **https://czerwiesaglodne.github.io/ogarnijsia/**,
- po pushu do `main` sprawdź zielony workflow i nową wersję strony,
- na iPhonie zamknij i otwórz PWA ponownie (czasem dwa razy).

Nie pushuj bez zgody użytkownika. Nie publikuj wersji bez podniesienia
`CACHE_NAME` i `APP_VERSION` — iPhone zostanie na starej wersji z cache.

## Testowanie przed publikacją

- [ ] `npm start` — aplikacja wstaje bez błędów w konsoli.
- [ ] Dane testowe są w `OGARNIJSIE_DATA_DIR`, nie w prawdziwym folderze.
- [ ] Przełącz wszystkie motywy; śnieg tylko w trzech świątecznych.
- [ ] Śnieg jest subtelny, nie zasłania tekstu, nie przechwytuje kliknięć.
- [ ] `prefers-reduced-motion: reduce` wyłącza śnieg.
- [ ] Dodaj kartę, punkt checklisty, przełącz punktację na `christmas`.
- [ ] Sprawdź zapis i ponowne otwarcie aplikacji.
- [ ] DevTools: iPhone 13 Pro Max 428×926 i 390×844 — brak poziomego
      przewijania, czytelna szuflada, karta, panel synchronizacji.
- [ ] Manifest PWA, ikony, `apple-touch-icon`; instalacja z Safari.
- [ ] `npm run dist` — tylko NSIS, nazwa `OGARNIJSIE-Setup-1.0.0.exe`,
      nowa ikona, osobny appId.
- [ ] `src/sw.js` i `src/index.html` mają tę samą wersję; `APP_FILES`
      zawiera `snow.js` i `apple-touch-icon-180.png`.
- [ ] Synchronizacja: health zwraca `app: 'OGARNIJSIE'`, parowanie działa,
      zmiany idą w obie strony, „Synchronizuj teraz” działa.
- [ ] `git status` w oryginalnym folderze — bez nowych zmian.
- [ ] Nie uruchamiaj instalatora na komputerze Natalii bez zgody.

## Zasady, których nie łamać

- Nie zmieniaj formatu `data.json` w sposób niekompatybilny.
- Nie usuwaj istniejących motywów ani emotek.
- Nie dodawaj zależności, jeśli wystarczy kilkanaście linii waniliowego JS.
- Nie osadzaj danych osobowych ani kopii tablic w repozytorium.
- Nie mieszaj danych OGARNIJSIE i OGARNIACZA.
- Nie zastępuj Tailscale gołym HTTP po LAN — iPhone wymaga HTTPS.
- Nie dodawaj wersji portable.
- Nie publikuj wersji bez podniesienia numeru w `sw.js`.
- Nie pushuj do GitHub ani nie instaluj aplikacji u Julki bez zgody.
