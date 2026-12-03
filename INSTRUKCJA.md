# OGARNIJSIE — instrukcja krok po kroku

Ta instrukcja jest dla Natalii (jednorazowa konfiguracja i publikacja)
oraz dla Julki (instalacja i codzienne używanie).

## Najważniejsze informacje

- **Komputer:** instalator `OGARNIJSIE-Setup-1.0.0.exe`.
- **iPhone:** PWA pod adresem
  **https://czerwiesaglodne.github.io/ogarnijsia/**
- **Synchronizacja:** Tailscale, czyli prywatny tunel między komputerem
  i telefonem. Dane tablic nie idą do chmury.
- **Dane na komputerze:** `%APPDATA%\OGARNIJSIE\data.json`.
- **Dane na iPhonie:** pamięć Safari; robić kopie zapasowe.
- OGARNIJSIE jest niezależne od OGARNIACZA Natalii — nie miesza z nim
  danych i nie zmienia tamtej aplikacji.

## Checklista na start

- [ ] Zbudowany instalator OGARNIJSIE.
- [ ] Nowe repo GitHub `ogarnijsia` i włączone GitHub Pages.
- [ ] Konto Tailscale Julki.
- [ ] Tailscale na komputerze i iPhonie, to samo konto.
- [ ] Włączone MagicDNS i HTTPS Certificates.
- [ ] OGARNIJSIE zainstalowane na komputerze Julki.
- [ ] PWA dodana do ekranu głównego iPhone’a.
- [ ] Telefon połączony z komputerem kodem jednorazowym.
- [ ] Test synchronizacji w obie strony.
- [ ] Pierwsza kopia zapasowa.

---

## A. Co jest czym

### Instalator Windows

Plik `OGARNIJSIE-Setup-1.0.0.exe` instaluje program na komputerze.
Po instalacji na pulpicie i w Menu Start pojawi się ikona OGARNIJSIE.
To nie jest wersja portable — program ma normalny instalator i deinstalator.

### PWA na iPhone

To aplikacja internetowa instalowana z Safari na ekran główny iPhone’a.
Działa jak zwykła aplikacja, ma własną ikonę i działa offline po pierwszym
otwarciu. Adres:

**https://czerwiesaglodne.github.io/ogarnijsia/**

### Tailscale

Tailscale to prywatna sieć VPN. Komputer i telefon widzą się w niej tak,
jakby były w jednej sieci, nawet gdy są na różnych Wi-Fi. Dzięki temu
synchronizacja działa przez HTTPS i nie trzeba otwierać portów w routerze.
Tablic nie wysyłamy do żadnej chmury.

---

## B. Jednorazowa publikacja mobilna (Natalia)

### B1. Utwórz repozytorium

1. Wejdź na GitHub i utwórz **nowe publiczne** repozytorium:
   **`CzerwieSaGlodne/ogarnijsia`**.
2. Nie dodawaj README ani `.gitignore` z poziomu GitHuba — pliki już są
   w folderze.

### B2. Wypchnij folder

Folder ma już lokalne repozytorium i pierwszy commit. W PowerShell:

```powershell
cd "C:\Users\Natalia\Documents\TO DO LIST DLA JULKI"
git remote add origin https://github.com/CzerwieSaGlodne/ogarnijsia.git
git push -u origin main
```

Jeśli folder nie ma jeszcze repozytorium (np. po skopiowaniu bez `.git`):

```powershell
git init -b main
git add .
git commit -m "OGARNIJSIE 1.0.0"
git remote add origin https://github.com/CzerwieSaGlodne/ogarnijsia.git
git push -u origin main
```

### B3. Włącz GitHub Pages

1. Wejdź w repo `ogarnijsia`.
2. **Settings → Pages**.
3. Jako **Source** wybierz **GitHub Actions**.
4. Poczekaj na zielony workflow **Publikacja OGARNIJSIE**.
5. Otwórz adres:
   **https://czerwiesaglodne.github.io/ogarnijsia/**
6. Sprawdź, że tytuł i ikona to OGARNIJSIE.

### B4. Jeśli adres jest inny

Domyślny adres jest pod kontem `CzerwieSaGlodne`, więc origin
`https://czerwiesaglodne.github.io` jest już dozwolony w synchronizacji.
Jeśli opublikujesz aplikację na innym koncie lub własnej domenie:

1. Otwórz `electron/sync-server.js`.
2. Dopisz dokładny origin (bez ścieżki) do `ALLOWED_ORIGINS`.
3. Zbuduj nowy instalator i wypchnij zmianę.
4. Opisz nowy adres w tym pliku i w `README.md`.

---

## C. Instalacja na komputerze Julki

1. Skopiuj `release\OGARNIJSIE-Setup-1.0.0.exe` na komputer Julki
   (pendrive, Dysk Google, e-mail — co wygodne).
2. Kliknij dwukrotnie instalator.
3. Jeśli Windows pokaże **SmartScreen**:
   - kliknij **Więcej informacji**,
   - potem **Uruchom mimo to**.
   Instalator nie jest podpisany certyfikatem, więc takie ostrzeżenie może
   się pojawić.
4. Przejdź przez kreator instalacji. Możesz zmienić folder instalacji.
5. Po instalacji uruchom **OGARNIJSIE** z pulpitu lub Menu Start.
6. Sprawdź, że w tytule okna i w pasku bocznym jest **OGARNIJSIE**.
7. Dane będą zapisywane w:
   `C:\Users\<użytkownik>\AppData\Roaming\OGARNIJSIE\data.json`

OGARNIJSIE może być zainstalowane obok innych programów. Nie miesza danych
z OGARNIACZEM Natalii.

---

## D. Tailscale

Najlepiej, żeby to było konto Tailscale Julki (na jej e-mail). Wtedy to ona
jest właścicielką prywatnej sieci.

1. Załóż konto na **tailscale.com** (jeśli jeszcze nie ma).
2. Zainstaluj Tailscale na **komputerze Julki**:
   - pobierz instalator z tailscale.com,
   - zainstaluj i zaloguj się kontem Julki,
   - upewnij się, że Tailscale jest połączony.
3. Zainstaluj **Tailscale** na iPhonie z App Store.
4. Zaloguj się **tym samym kontem** co na komputerze.
5. Włącz VPN w aplikacji Tailscale na iPhonie.
6. Wejdź w panel administracyjny Tailscale (login.tailscale.com):
   - **DNS** → włącz **MagicDNS**,
   - **DNS** → włącz **HTTPS Certificates**.
7. Sprawdź, że komputer i iPhone są widoczne na liście urządzeń
   w panelu Tailscale.

Bez tego kroku synchronizacja nie zadziała. Komputer i telefon muszą być
w **tym samym tailnecie**, czyli na tym samym koncie Tailscale.

---

## E. Pierwsze połączenie telefonu z komputerem

### E1. Komputer

1. Otwórz OGARNIJSIE na komputerze Julki.
2. Kliknij **Synchronizacja** (w pasku bocznym) albo
   **Plik → Synchronizacja z telefonem…**.
3. Kliknij **Włącz synchronizację**.
4. Poczekaj, aż pojawi się:
   - adres typu `https://nazwa-komputera.tail….ts.net`,
   - 6-cyfrowy **kod jednorazowy**.
5. Jeśli zamiast adresu jest błąd:
   - sprawdź, czy Tailscale jest włączony i zalogowany,
   - sprawdź MagicDNS i HTTPS Certificates,
   - kliknij **Spróbuj ponownie**.

Kod jest ważny około godziny. Jeśli wygaśnie, kliknij **Nowy kod**.

### E2. iPhone — instalacja PWA

1. Otwórz **Safari** na iPhonie (nie Chrome).
2. Wejdź na:
   **https://czerwiesaglodne.github.io/ogarnijsia/**
3. Poczekaj, aż aplikacja się załaduje.
4. Dotknij przycisku **Udostępnij** (kwadrat ze strzałką).
5. Wybierz **Dodaj do ekranu początkowego**.
6. Nazwa: **OGARNIJSIE**. Dotknij **Dodaj**.
7. Otwórz OGARNIJSIE z ekranu głównego iPhone’a.

Jeśli w Safari nie ma opcji „Dodaj do ekranu początkowego”, upewnij się,
że używasz Safari, a nie Chrome’a ani innej przeglądarki.

### E3. iPhone — połączenie

1. W OGARNIJSIE dotknij **☰** (menu).
2. Wybierz **Synchronizacja**.
3. Wpisz **adres komputera** z panelu na komputerze.
4. Wpisz **6-cyfrowy kod**.
5. Przy pierwszym połączeniu zostaw zaznaczone:
   **„Zastąp dane tego telefonu danymi z komputera”**.
   To najbezpieczniejszy wariant, jeśli komputer ma już tablice.
6. Dotknij **Połącz z komputerem**.
7. Poczekaj na komunikat o połączeniu.

### E4. Test w obie strony

1. Na iPhonie dodaj testową kartę.
2. W panelu synchronizacji dotknij **Synchronizuj teraz**.
3. Sprawdź, czy karta pojawiła się na komputerze.
4. Na komputerze dodaj drugą testową kartę.
5. Na iPhonie otwórz aplikację ponownie albo dotknij **Synchronizuj teraz**.
6. Sprawdź, czy karta pojawiła się na iPhonie.
7. Usuń testowe karty.

---

## F. Codzienne używanie

- Komputer może zostać w zasobniku systemowym po zamknięciu okna. W panelu
  synchronizacji włącz **„Zostaw OGARNIJSIE w zasobniku”** i
  **„Uruchamiaj przy starcie Windows”**.
- iPhone synchronizuje się, gdy aplikacja jest otwarta. Po dłuższej przerwie
  otwórz OGARNIJSIE i poczekaj chwilę — zmiany same się dogonią.
- Tailscale musi być włączony na obu urządzeniach. Na iPhonie ma być
  widoczny aktywny VPN.
- Jeśli komputer jest wyłączony, telefon nie połączy się, dopóki komputer
  nie wróci do sieci.
- Dane nie idą do chmury. Synchronizacja jest prywatna, przez Tailscale.

---

## G. Aktualizacje

### Komputer

1. Zbuduj nowy instalator (`npm run dist`).
2. Zainstaluj go na komputerze Julki.
3. Dane w `%APPDATA%\OGARNIJSIE` zostają.

### iPhone

1. Po wdrożeniu nowej wersji na GitHub Pages zamknij PWA.
2. Otwórz ją ponownie, w razie potrzeby dwa razy.
3. Sprawdź numer wersji w panelu synchronizacji.
4. Nie trzeba odinstalowywać aplikacji ani czyścić danych.

Każde wydanie musi mieć podniesione wersje w `src/sw.js`,
`src/index.html` i `src/js/pwa.js`. Bez tego iPhone może zostać
na starej wersji z cache.

---

## H. Kopie zapasowe

### Komputer

- **Plik → Zapisz kopię…** albo `Ctrl+E`.
- Kopia to zwykły plik JSON.
- Przed synchronizacją, która zmienia dane, komputer zapisuje kopię
  `kopia-przed-….json` w `%APPDATA%\OGARNIJSIE`.

### iPhone

- **☰ → Zapisz kopię tablic** — Safari zapisze plik JSON.
- **☰ → Wczytaj kopię tablic** — przywrócenie z pliku.
- Aplikacja przypomina o kopii, jeśli minął tydzień.
- W skrajnych przypadkach iOS może usunąć dane strony; regularna kopia
  jest ważna.

Kopię z komputera można przesłać na iPhone’a (Dysk Google, WhatsApp, kabel)
i wczytać w aplikacji. W drugą stronę działa to samo.

---

## I. Gdy coś nie działa

| Problem | Co zrobić |
|---|---|
| SmartScreen blokuje instalator | **Więcej informacji → Uruchom mimo to** |
| „Nie znaleziono Tailscale” | Zainstaluj Tailscale na komputerze i zaloguj się |
| „Tailscale nie jest połączony” | Włącz Tailscale na komputerze i iPhonie |
| Brak adresu `.ts.net` | Włącz **MagicDNS** w panelu Tailscale |
| Błąd HTTPS Certificates | Włącz **HTTPS Certificates** w panelu Tailscale |
| Kod wygasł | Kliknij **Nowy kod** na komputerze |
| Telefon nie łączy się | Sprawdź Tailscale na iPhonie, adres, kod i czy komputer jest włączony |
| PWA nie chce się zainstalować | Otwórz adres w **Safari**, nie w Chrome; wybierz **Udostępnij → Dodaj do ekranu początkowego** |
| Stara wersja na iPhonie | Zamknij i otwórz PWA dwa razy; sprawdź wersję w panelu synchronizacji |
| Brak uprawnień administratora | Uruchom instalator jako administrator |
| Synchronizacja nie widzi zmian | Otwórz aplikację na iPhonie i kliknij **Synchronizuj teraz**; sprawdź Tailscale |
| Chcę odświeżyć połączenie | Na komputerze **Nowy kod**, na iPhonie wpisz nowy kod |
| Chcę odłączyć telefon | Na komputerze **Odłącz telefon** |

Jeśli komputer był wyłączony, telefon pokaże brak połączenia. Po włączeniu
komputera kolejna synchronizacja wykona się sama.

---

## J. Bezpieczeństwo

- Kod jednorazowy wygasa po około godzinie. Nie wysyłaj go osobom trzecim.
- Synchronizacja działa tylko w prywatnej sieci Tailscale.
- Tailscale to tunel, nie chmura z tablicami. Dane zostają na urządzeniach.
- Nie commituj `data.json` ani kopii do repozytorium.
- Nie zmieniaj danych OGARNIACZA Natalii — OGARNIJSIE ma własny folder.

---

## Szybka ściąga dla Julki

1. Otwórz OGARNIJSIE na komputerze.
2. Uruchom Tailscale, jeśli nie działa.
3. Otwórz OGARNIJSIE na iPhonie.
4. Poczekaj na synchronizację albo dotknij **Synchronizuj teraz**.
5. Raz w tygodniu zrób kopię: komputer **Plik → Zapisz kopię…**,
   iPhone **☰ → Zapisz kopię tablic**.
