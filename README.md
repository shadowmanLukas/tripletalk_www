# TripleTalk WWW

Statyczna strona Astro dla `tripletalk.app`, wraz ze statycznym panelem administratora pod `/adminpanel`.

## Architektura

- Astro z routingiem plikowym w `src/pages`.
- Tailwind CSS przez Vite oraz istniejące style projektu.
- Wszystkie strony, łącznie z `/adminpanel`, są generowane do statycznych plików HTML/CSS/JS.
- Każda strona publiczna ma osobny adres w każdym języku: polski bez prefiksu (`/`, `/guide/`, `/privacy/`, `/terms/`, `/support/`), angielski pod `/en/`, niemiecki pod `/de/`. Wersje są połączone przez `hreflang` (x-default: angielska) i `sitemap.xml`, a pływający przełącznik języka (ikona globusa w prawym dolnym rogu, `src/components/LanguageSwitch.astro`) prowadzi pod odpowiedni adres i zapamiętuje wybór. Adresy i tytuły podstron są w `src/lib/site-pages.ts`.
- Wykrywanie języka (`src/scripts/visitor-language.ts`, wywoływane z `SiteHeader.astro`): raz na sesję przeglądarki strona sprawdza kraj z `/cdn-cgi/trace` Cloudflare (PL → polski, DE/AT/CH/LI → niemiecki, każdy inny kraj → angielski; lokalnie język przeglądarki/strefa czasowa) i przenosi pod odpowiednik z linków `hreflang`. Wybór z przełącznika ma pierwszeństwo przed krajem. Bez zapisanego wyboru strona zostaje, jeśli jej język jest jednym z języków przeglądarki (np. Polak za granicą). Roboty (Googlebot itd.) nigdy nie są przekierowywane, więc wszystkie wersje pozostają indeksowane. Aplikacja mobilna otwiera polskie adresy dla języka polskiego, a `/en/` dla pozostałych (do zmiany w repo aplikacji: `/de/` dla niemieckiego).
- Strona 404 (`src/pages/404.astro`) jest jedyną stroną trójjęzyczną przełączaną w przeglądarce, tym samym mechanizmem.
- Panel używa Firebase Web SDK bez SSR, własnego API, Firebase Admin SDK i procesu Node na produkcji.
- Authentication chroni sesję użytkownika, a custom claim `admin: true` i Firebase Security Rules egzekwują dostęp do danych.
- Firestore: projekt `lexigo-b2aee`, domyślna baza, kolekcja `feedback`.
- Storage: `lexigo-b2aee.firebasestorage.app`.

Node.js jest wymagany wyłącznie podczas instalacji zależności, testów i statycznego builda.

## Link kampanii `/get`

`https://tripletalk.app/get?s=<źródło>&c=<kampania>[&m=<typ>]` to jeden link do reklam i kampanii. iPhone i iPad trafiają od razu do App Store, Android do Google Play, a komputer widzi oba przyciski. Przykład: `/get?s=tiktok&c=weekend_1204`.

- App Store dostaje `ct=<s>_<c>` (App Store Connect → App Analytics → Acquisition → Campaigns, maks. 40 znaków).
- Google Play dostaje `referrer=utm_source=<s>&utm_medium=<m>&utm_campaign=<c>` (Play Console i GA4/Firebase jako źródło pierwszego użytkownika).
- Domyślnie `s=link`, `m=paid`, a bez `c` kampania nazywa się jak źródło. Parametry są oczyszczane do `[a-z0-9_-]`, maks. 30 znaków.
- Pełny opis i przykłady: `docs/link-kampanii.md`.
- Logika: `src/lib/store-redirect.ts` (testy w `test/store-redirect.test.ts`), skrypt `src/scripts/store-redirect.ts`, strona `src/pages/get.astro`. Strona ma `noindex` i `no-store` (`public/_headers`) i nie jest w `sitemap.xml`.

## Regulamin, Polityka Prywatności i instrukcja

Treść `/terms/`, `/privacy/` i instrukcji na `/guide/` (oraz ich wersji pod `/en/` i `/de/`) to niezmienione kopie plików z repo aplikacji (`../tripletalk`, gałąź `main`):

| Plik w tym repo                     | Źródło                                                                  |
| ----------------------------------- | ----------------------------------------------------------------------- |
| `src/documents/legal/terms.pl.md`   | `docs/legal/terms/terms_2026-10-07.pl.md`                               |
| `src/documents/legal/terms.en.md`   | `docs/legal/terms/terms_2026-10-07.en.md`                               |
| `src/documents/legal/privacy.pl.md` | `docs/legal/privacy/privacy_2026-10-07.pl.md`                           |
| `src/documents/legal/privacy.en.md` | `docs/legal/privacy/privacy_2026-10-07.en.md`                           |
| `src/documents/guide/guide.pl.md`   | `docs/guide/guide_2026-10-07.pl.md`                                     |
| `src/documents/guide/guide.en.md`   | `docs/guide/guide_2026-10-07.en.md`                                     |
| `src/documents/legal/terms.de.md`   | brak — wersja niemiecka powstała tu, do przeniesienia do repo aplikacji |
| `src/documents/legal/privacy.de.md` | jw.                                                                     |
| `src/documents/guide/guide.de.md`   | jw.                                                                     |

Aktualizacja to podmiana tych plików. Nie edytuj ich ręcznie. Placeholdery `[UZUPEŁNIJ: ...]` / `[FILL IN: ...]` są zastępowane danymi firmy z `src/lib/company.ts`, a build produkcyjny przerywa się, jeśli któryś placeholder zostanie na stronie. Przekształcenia HTML (kotwice z prefiksem języka, tabele, FAQ jako `<details>`, linki w instrukcji) są w `src/lib/markdown-document.ts`.

## Konfiguracja Firebase Web

W Firebase Console otwórz **Project settings → General → Your apps → Web app**. Jeżeli projekt nie ma aplikacji webowej, najpierw ją zarejestruj. Skopiuj wartości z obiektu `firebaseConfig` do zmiennych Cloudflare Pages:

- `PUBLIC_FIREBASE_API_KEY`
- `PUBLIC_FIREBASE_AUTH_DOMAIN`
- `PUBLIC_FIREBASE_PROJECT_ID=lexigo-b2aee`
- `PUBLIC_FIREBASE_STORAGE_BUCKET=lexigo-b2aee.firebasestorage.app`
- `PUBLIC_FIREBASE_APP_ID`
- `PUBLIC_ADMIN_FIREBASE_EMAIL` — e-mail konta Firebase Auth mapowanego w UI na login `admin`

Są to publiczne dane konfiguracyjne osadzane podczas builda. Nie ustawiaj hasła administratora jako zmiennej Cloudflare. Hasło należy ustawić lub zresetować wyłącznie w Firebase Authentication.

Konto administratora musi mieć custom claim:

```text
admin: true
```

Claim należy nadać przez zaufane narzędzie administracyjne lub backend aplikacji mobilnej korzystający z Firebase Admin SDK — nie z tej strony. Po zmianie claimu wyloguj użytkownika, aby panel pobrał świeży token.

## Tryb jasny i ciemny

Strony publiczne domyślnie działają według ustawienia systemu. Przycisk obok wyboru języka (`src/components/ThemeToggle.astro`) zapisuje wybór w `localStorage` (`tripletalk-theme`) i ustawia `data-theme` na `<html>`. `src/components/ThemeInit.astro` robi to przed pierwszym wyświetleniem strony, żeby nie mignął drugi tryb. Logika: `src/scripts/site-theme.ts`, testy: `test/site-theme.test.ts`.

## Zrzuty ekranu i grafiki

| Folder                         | Nazwa pliku                            | Zawartość                                                                                       |
| ------------------------------ | -------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `public/assets/screens/`       | `<ekran>-<pl/en/de>-<light/dark>.webp` | Ekrany aplikacji, 920×2000: `collections` (góra strony), `word-selection`, `audio`, `dashboard` |
| `public/assets/illustrations/` | `<grafika>-<light/dark>.webp`          | `school-classroom` (sekcja dla nauczycieli), `mascot-on-heading` (smok na nagłówku)             |

Aby wymienić zrzut, podmień plik pod tą samą nazwą. Ekrany i opisy przypisuje `src/lib/landing-content.ts` (`image` to tryb ciemny, `imageLight` jasny), a wyświetla `src/components/ThemedScreenshot.astro`, który pobiera tylko obraz dla bieżącego trybu.

Starsze pliki `tripletalk-*.webp` bezpośrednio w `public/assets/` nie są już używane na stronie głównej. Część z nich potrzebuje `npm run og`, więc przed usunięciem sprawdź `scripts/og-images.mjs`.

## Podglądy linków

Obrazki podglądu (Open Graph, 1200×630, JPEG) leżą w `public/og/`: `home-pl`, `home-en` oraz `guide`, `privacy`, `terms` i `support` w wersjach `-pl` i `-en`. Generuje je `npm run og` (`scripts/og-images.mjs`: szablony HTML renderowane przez headless Chrome i kompresowane przez sharp). Teksty na obrazkach zmienia się w tym skrypcie, a potem trzeba go uruchomić ponownie i zacommitować nowe pliki. Metatagi ustawia `src/components/SocialMeta.astro`; tytuły i opisy strony głównej są w `landingSeo` (`src/lib/landing-content.ts`), a podstron w `subPageMeta` (`src/lib/site-pages.ts`).

## Google Analytics

Strony publiczne (bez `/adminpanel`) mogą korzystać z Google Analytics 4. Wystarczy ustawić zmienną builda `PUBLIC_GA_MEASUREMENT_ID` (format `G-XXXXXXXXXX`, z **GA → Administracja → Strumienie danych → Sieć**). Bez niej strona buduje się bez analityki.

`gtag.js` ładuje się dopiero po kliknięciu „Akceptuję” w banerze cookies (`src/components/CookieConsent.astro`, logika w `src/scripts/analytics.ts`). Do tego czasu nic nie trafia do Google i nie są zapisywane żadne cookies. Wybór jest zapisywany w `localStorage`, a przycisk „Cookies” w stopce pozwala go zmienić; odrzucenie usuwa cookies `_ga*`. Sygnały reklamowe (`ad_storage`, `ad_user_data`, `ad_personalization`) są zawsze wyłączone przez Consent Mode.

## Security Rules

Aktualne reguły i indeksy znajdują się w sąsiednim repozytorium `tripletalk`. Zmiany potrzebne panelowi są tu trzymane jako patche: zachowują istniejącą walidację i dodają tylko uprawnienia odczytu dla administratora.

Już zastosowane w `tripletalk` (historia):

- [firebase-rules/firestore.rules.patch](firebase-rules/firestore.rules.patch): feedback.
- [firebase-rules/storage.rules.patch](firebase-rules/storage.rules.patch): załączniki feedbacku.
- [firebase-rules/admin-statistics.rules.patch](firebase-rules/admin-statistics.rules.patch): odczyt `users` i `users/*/lessons`.
- [firebase-rules/admin-statistics-collection-group.rules.patch](firebase-rules/admin-statistics-collection-group.rules.patch): odczyt `collectionGroup("lessons")`.

Te patche są już w `tripletalk` `main` (commit `ab6f6dd` z 2026-10-01, testy reguł 79/79):

1. [firebase-rules/remove-admin-ai-uploads.rules.patch](firebase-rules/remove-admin-ai-uploads.rules.patch) usuwa nieużywany już odczyt `collectionGroup("lexiAiUploads")` przez admina (po usunięciu zakładki Costs).
2. [firebase-rules/admin-learning-activity.rules.patch](firebase-rules/admin-learning-activity.rules.patch) pozwala adminowi czytać `collectionGroup("learningStats")` (miara aktywności w User Stats).
3. [firebase-rules/admin-school-stats.rules.patch](firebase-rules/admin-school-stats.rules.patch) pozwala adminowi czytać `schoolUsers`, `schoolClasses`, `schoolLessons`, `schoolMemberships`, `schoolAssignments` i `schoolProgress` (School Stats). Kody uczniów, blokady, liczniki limitów i karty pozostają niedostępne.
4. [firebase-rules/admin-user-stats.indexes.patch](firebase-rules/admin-user-stats.indexes.patch) (indeksy, nie reguły) włącza indeksy collection group dla `lessons.createdFromCommonCollection` i `learningStats.date`, z zachowaniem domyślnych indeksów kolekcji tych pól.

Nie nakładaj ich ponownie: `git apply` patcha 4 przeszedłby z przesunięciem i zdublował wpisy w `firestore.indexes.json`.

Do zastosowania (wygenerowany na `tripletalk` `main` z 2026-10-18):

5. [firebase-rules/admin-lesson-flashcard-sum.indexes.patch](firebase-rules/admin-lesson-flashcard-sum.indexes.patch) (indeksy) dodaje indeks collection group dla `lessons.flashcardCount` (z zachowaniem domyślnych indeksów kolekcji) i indeks złożony collection group `createdFromCommonCollection` + `flashcardCount`. Bez nich User Stats nie może zsumować fiszek zapytaniem `sum()` i liczy lekcje, czytając każdy dokument lekcji (komunikat „Lessons were counted by reading every lesson document…”).

6. [firebase-rules/admin-learning-stats.rules.patch](firebase-rules/admin-learning-stats.rules.patch) (reguły, wygenerowany na `tripletalk` `main` `1b5c6af0` z 2026-12-12) pozwala adminowi czytać `users/*/private/monetization` (plan: Google Play, App Store, Trial, Reward, Free) i `users/*/devices` (platforma i wersja aplikacji) w zakładce Learning Stats. Inne dokumenty `private` (np. `aiUsage`) pozostają tylko dla właściciela, a zapis i odczyt `collectionGroup("devices")` dalej są zablokowane. Uwaga: reguły nie ograniczają pól, więc admin widzi cały dokument `monetization`, łącznie z identyfikatorami zakupów; panel czyta go wyłącznie dla wyświetlanych top użytkowników i pokazuje tylko plan. Testy reguł: 83/83. **Zastosowany w `tripletalk` `main` (commit `f0f7d717`) i wdrożony 2026-12-12 — nie nakładaj ponownie.**

Sprawdzenie i zastosowanie, z katalogu `tripletalk_www`:

```bash
git -C ../tripletalk apply --check ../tripletalk_www/firebase-rules/admin-lesson-flashcard-sum.indexes.patch
```

```bash
git -C ../tripletalk apply ../tripletalk_www/firebase-rules/admin-lesson-flashcard-sum.indexes.patch
```

Testy reguł (patche 1–3 i 6 dodają je do `rules-tests/admin-panel.rules.test.js`; patch 5 zmienia tylko indeksy):

```bash
cd ../tripletalk/rules-tests && npm test
```

Po przeglądzie zmian reguły można wdrożyć z repozytorium mobilnym:

```bash
cd ../tripletalk
firebase deploy --only firestore:rules,firestore:indexes,storage
```

Sam patch indeksów wystarczy wdrożyć poleceniem `firebase deploy --only firestore:indexes`. Budowa indeksów w Firebase trwa od kilku minut wzwyż; do tego czasu panel nadal liczy lekcje, czytając dokumenty.

Pobieranie załączników przez `getBlob()` wymaga także CORS bucketu. Gotowa konfiguracja znajduje się w [firebase-rules/storage.cors.json](firebase-rules/storage.cors.json). Zastosuj ją osobno dopiero po przeglądzie:

```bash
gcloud storage buckets update gs://lexigo-b2aee.firebasestorage.app \
  --cors-file=../tripletalk_www/firebase-rules/storage.cors.json
```

CORS jedynie pozwala przeglądarce wysyłać żądania z `tripletalk.app`; każde żądanie nadal podlega Firebase Authentication i Storage Security Rules. Jeśli panel ma być testowany z domeny preview Cloudflare, dodaj jej dokładny origin do pliku przed ustawieniem CORS. Nie używaj publicznego wildcardu jako zamiennika reguł.

Nie wdrażaj reguł przed utworzeniem kopii/commita bieżącego stanu i ich przetestowaniem. Reguły nie są wdrażane automatycznie przez build strony.

Zmiana Firestore pozwala administratorowi czytać i usuwać feedback oraz aktualizować wyłącznie `status`, `completedAt` i `completedBy`. Zwykły użytkownik nadal może jedynie utworzyć własne zgłoszenie zgodnie z dotychczasową walidacją. Zmiana Storage pozwala administratorowi czytać i usuwać załączniki z `feedback`; nie dodaje publicznego dostępu ani możliwości uploadu przez administratora.

Osobny patch statystyk pozwala administratorowi wyłącznie odczytywać dokumenty `users` i `users/*/lessons`. Panel używa ich do agregatów liczbowych; prywatne podkolekcje użytkowników i operacje zapisu pozostają niedostępne.

Uzupełniający patch collection group zezwala administratorowi na odczyt zapytań `collectionGroup("lessons")`, których panel używa do zsumowania liczby lekcji i pól `flashcardCount`.

Zakładka Learning Stats (`#learning-stats`) czyta dni nauki z ostatnich 35 dni (`collectionGroup("learningStats")`, ten sam indeks i reguła co User Stats), profile uczących się i kont z ostatnich 4 tygodni (`users`) oraz `statistics/premium`. Pokazuje uczących się dziś i w okresie 7/14/30 dni, regularnych (4+ dni nauki w okresie), odsetek dni z celem dziennym, karty na dzień nauki, wykres uczących się według liczby kart (1–19, 20–29, 30+), top 20 uczących się z paskiem dni, serią, planem i oznaczeniem „Idle” (brak nauki od 2+ dni) oraz tygodniowe kohorty nowych kont. Dni to lokalne daty użytkownika, konta liczone są wg daty w Polsce. Konta testowe właściciela są pomijane (lista w `src/lib/learning-stats.ts`, `isInternalTester`); po wyczyszczeniu konta testowego dopisz tam jego nowy uid. Plan i urządzenie wymagają patcha 6 (wdrożony); bez niego tabela pokazuje „—” w kolumnie planu, platformę bierze z dokumentu użytkownika i wyświetla nazwę brakującego patcha.

Indeks `lessons.createdFromCommonCollection` pozwala User Stats liczyć lekcje i fiszki zapytaniami agregującymi (`count()`/`sum()`) zamiast pobierać każdą lekcję. Bez niego panel działa dalej, ale czyta wszystkie dokumenty lekcji i pokazuje o tym informację. Bez reguły lub indeksu dla `learningStats` kafelki aktywności pokazują „Activity data unavailable” z nazwą brakującego patcha, a reszta zakładki działa normalnie.

## User Stats

Zakładka `/adminpanel#user-stats` (dawniej Statistics; stary adres `#statistics` przekierowuje) pokazuje:

- **Users now:** liczbę kont, aktywne premium oraz aktywnych uczących się z ostatnich 7 i 30 dni. Aktywny uczący się to użytkownik, który danego dnia oznaczył co najmniej jedną fiszkę jako znaną (`users/{uid}/learningStats/{dzień}`, lokalna data urządzenia). `lastSignInAt` nie jest używane, bo zmienia się tylko przy jawnym logowaniu, a nie przy otwarciu aplikacji.
- **Content now:** lekcje i fiszki tworzone przez użytkowników (bez gotowych kolekcji) oraz średnie.
- **Wykres dzienny** dla wybranego zakresu (domyślnie bieżący tydzień UTC od poniedziałku do dziś, najwyżej 180 dni) z przełącznikiem: nowi użytkownicy (po `createdAt`, dzień UTC) albo aktywni uczący się (dokumenty `learningStats` z danego dnia; lokalną datę dopasowuje okno ±12 h wokół północy UTC).
- Podział kont na metodę logowania (`authProvider`) i aktywnego premium na źródło (trial, App Store, Google Play).
- Aktywne premium czyta z `statistics/premium`, które co 30 minut zapisuje funkcja `countActivePremium` z repozytorium `tripletalk`: liczy użytkowników, których `users/{uid}/private/monetization` ma `premiumExpiresAt` albo `trialExpiresAt` w przyszłości (subskrypcja ma pierwszeństwo przed trialem). Panel nie może czytać `private/monetization`, a backend nie zapisuje `users.premiumIsActive`, więc to pole nie jest używane. Zakupy z sandboxu Apple (np. konto App Review) są liczone jak subskrypcje.

Wszystko jest liczone zapytaniami `count()`/`sum()`, bez pobierania dokumentów użytkowników. Jedynym wyjątkiem są liczby różnych aktywnych użytkowników z 7 i 30 dni: tego nie da się policzyć po stronie serwera, więc panel czyta dokumenty `learningStats` z ostatnich 30 dni (jeden mały dokument na użytkownika i dzień, najwyżej 10 000, czyli maksymalny limit zapytania Firestore). Wyniki są cache'owane do odświeżenia albo wylogowania, a dzisiejszy dzień jest zawsze liczony od nowa.

## School Stats

Zakładka `/adminpanel#school-stats` pokazuje stan funkcji Szkoła (struktura danych: `docs/school/SPEC.md` w repozytorium `tripletalk`):

- **People:** konta Szkoły, nauczyciele, uczniowie, uczniowie w klasach (zaakceptowane członkostwa).
- **Classes and lessons:** klasy (ze średnią uczniów na klasę), lekcje nauczycieli (w tym opublikowane, czyli zablokowane), karty (`cardCount`), przypisania lekcji do klas (w tym aktywne lub zaplanowane, `availableTo` w przyszłości).
- **Learning and health:** rozpoczęte przypisania (`schoolProgress`), postęp z ostatnich 7 dni oraz suma kart z oczekującym i nieudanym audio.
- **Wykres dzienny** z przełącznikiem: nowe konta Szkoły, lekcje opublikowane do klas, przypisania rozpoczęte przez uczniów.
- Tabele: role, statusy zaproszeń do klas, stany publikacji przypisań.

Panel używa wyłącznie zapytań `count()`/`sum()` i nie pobiera imion, kodów uczniów ani treści kart. Wymaga patcha `admin-school-stats.rules.patch`; bez niego zakładka pokazuje komunikat o braku uprawnień. Zaproszenia „expired” są w danych zwykłym `pending` (aplikacja wylicza wygaśnięcie z `expiresAt`), więc panel liczy je jako oczekujące.

## Functions Stats

Zakładka `/adminpanel#functions-stats` pokazuje dzienne zużycie płatnych API (tokeny Gemini i znaki Google Text-to-Speech) w podziale na Cloud Functions. Źródłem prawdy o danych jest `docs/functions/STATISTICS.md` w repozytorium `tripletalk`.

- Raporty są budowane z agregatów `statistics/aiUsage/daily` i `statistics/aiUsage/dailyByFunction` (zakres do 180 dni, plus 7 dni wcześniej jako punkt odniesienia dla alertów). Surowe `events` są czytane tylko po włączeniu „Include today”, dla dni po ostatniej agregacji (najwyżej 3 dni, do 5000 zdarzeń na dzień). Domyślny zakres to bieżący tydzień UTC od poniedziałku do dziś, z włączonym „Include today”; tak samo w School Stats, a App Check bez „Include today”.
- Wszystkie daty to dni UTC. Panel pokazuje czas ostatniej agregacji i ostrzega, gdy jest starsza niż 36 godzin.
- Koszt jest szacunkiem liczonym w przeglądarce z cennika w [src/lib/ai-pricing.ts](src/lib/ai-pricing.ts) (ceny za 1M tokenów dla modeli Gemini i za 1M znaków dla typów głosów TTS, z datą obowiązywania i linkami do cenników Google). Model albo głos bez ceny jest pokazywany jako „no price”, nie jako 0. Przy zmianie cen Google zaktualizuj ten plik.
- Alerty: średnie wyjście na wywołanie operacji Gemini ponad 2 razy wyższe niż średnia z poprzednich 7 dni oraz dzienny koszt funkcji powyżej progu. Próg ustawia się w panelu i jest zapamiętywany tylko w tej przeglądarce.
- Wyniki dla tego samego zakresu są cache'owane do odświeżenia albo wylogowania.

Odczyt wymaga reguły `match /statistics/{document=**} { allow read: if isAdmin(); }`, która jest już w `firestore.rules` repozytorium `tripletalk`. Ten panel nie potrzebuje do tego osobnego patcha i nigdy nie zapisuje do `statistics`.

### Limits & errors

Blok na dole Functions Stats (do 2026-11-15 osobna zakładka; stary link `/adminpanel#ai-limits` otwiera Functions Stats) używa tego samego zakresu dat, „Include today” i przycisku Refresh. Pokazuje dziennie, ile razy limity aplikacji odmówiły użytkownikom pracy AI (`limit`), ile pracy AI skończyło się ostatecznym błędem (`failure`), ile razy triggery backendu były ponawiane (`retry`) i ile treści odrzuciła moderacja Szkoły (`moderation`). Dane zbiera backend od 2026-10-18, opis pól i kodów jest w sekcji „Limity, błędy i ponowienia” w `docs/functions/STATISTICS.md` repozytorium `tripletalk`.

- Czyta te same dokumenty co Functions Stats (`daily`, `dailyByFunction`, dla dzisiejszego dnia `events` z `type == "outcome"`, filtrowane w przeglądarce), przez wspólny moduł [src/scripts/ai-usage-data.ts](src/scripts/ai-usage-data.ts) z jednym cache na sesję. Dodatkowo pobiera dokumenty `daily` poprzedniego zakresu tej samej długości, do porównania w kafelkach.
- Dni bez nowych pól (zagregowane przed 2026-10-18 albo jeszcze niezagregowane) są pokazywane jako „No data”, nie jako 0. Zakres zaczynający się wcześniej jest domyślnie przycinany do 2026-10-18, z widoczną informacją.
- Sumy to suma pola `count` (elementy, nie użytkownicy). Liczba użytkowników jest pokazywana jako zakres dziennych `users` (min–max, średnia w podpowiedzi), nigdy jako suma między dniami. Dla ponowień jest „–”. `userHash` nie jest wyświetlany ani przechowywany; dla dzisiejszego dnia panel liczy tylko liczbę różnych wartości.
- Wyróżnienia: `moderation_failed_open` zawsze, gdy wystąpił; ostateczne błędy funkcji powyżej 2% jej wywołań w danym dniu (albo błędy bez żadnego wywołania); ponowienia ponad 3 razy powyżej średniej z 7 poprzednich dni z danymi (średnia liczona jako co najmniej 1); kod moderacji odrzucony dla co najmniej 5 różnych użytkowników w dniu (możliwe fałszywe odrzucenia) albo co najmniej 10 razy w dniu z jednym użytkownikiem (możliwe nadużycie). Progi ustawia się w panelu, są zapamiętywane tylko w tej przeglądarce.
- Zawsze widoczne są kafelki, alerty i tabela funkcji. Wykres i tabela kodów danej kategorii pojawiają się tylko wtedy, gdy w zakresie coś się wydarzyło; wykres błędów przy samych ponowieniach nazywa się „Retries per day”.
- Kliknięcie funkcji otwiera jej dzienny trend i kody. Błędy techniczne Google i Cloud Run są w Google Cloud Console, do której blok linkuje.

Nie wymaga nowych reguł ani indeksów: odczyt `statistics/**` dla admina już jest w `firestore.rules`, a widok funkcji korzysta z danych zakresu pobranych jednym zapytaniem.

## App Check

Zakładka `/adminpanel#app-check` pokazuje odrzucenia App Check, czyli 401 z funkcji z `enforceAppCheck: true` (wpis Cloud Logging „Callable request verification failed: AppCheck token was rejected.”, bez uid). Czyta `statistics/appCheck/daily/{dzień UTC}`, które co godzinę zapisuje funkcja `countAppCheckRejections` z repozytorium `tripletalk`; przeglądarka nie ma dostępu do Cloud Logging.

- Zakres dat jak w innych zakładkach, domyślnie bieżący tydzień UTC od poniedziałku do dziś. Cloud Logging trzyma logi 30 dni, a liczenie ruszyło 2026-11-15, więc starsze dni są pokazywane jako „No data”.
- Kafelki: odrzucenia, serie (odrzucenia tej samej platformy i wersji aplikacji bez przerwy ponad 5 minut, przybliżona liczba prób), dni z odrzuceniami, ostatnie odrzucenie.
- Wykres dzienny według funkcji, tabele według funkcji, platformy i wersji aplikacji (wersje od najnowszej; Android nie wysyła wersji) oraz lista dni z godzinami pierwszego i ostatniego odrzucenia.

Panel ma tryb jasny i ciemny. Domyślnie działa według ustawienia systemu, a przycisk w nagłówku zapamiętuje wybór w tej przeglądarce.

## Lokalna weryfikacja

Skopiuj `.env.example` do nieśledzonego `.env` i uzupełnij publiczną konfigurację Firebase Web, a następnie:

```bash
npm ci
npm run format:check
npm run lint
npm run check
npm test
npm run build
npm run preview
```

## Cloudflare Pages

Konfiguracja projektu:

- Framework preset: **Astro**
- Install command: `npm ci`
- Build command: `npm run build`
- Build output directory: `dist`
- Production branch: `main`
- Node version podczas builda: 22
- Zmienne builda: wszystkie zmienne `PUBLIC_*` wymienione powyżej

W Firebase Authentication dodaj `tripletalk.app` do **Settings → Authorized domains**.

Pliki `public/_redirects` i `public/_headers` są kopiowane do `dist`. Pierwszy zapewnia fallback `/adminpanel` i `/adminpanel/*` do statycznego `adminpanel/index.html`, a drugi ustawia `no-store`, `noindex` i podstawową CSP dla panelu.

Po ustawieniu zmiennych uruchom ponowne wdrożenie przez push do podłączonej gałęzi lub **Deployments → Retry deployment** w Cloudflare Pages. Zmienne `PUBLIC_*` są osadzane podczas builda, więc ich zmiana zawsze wymaga nowego deploymentu.

Żadne wdrożenie strony ani reguł Firebase nie jest wykonywane przez tę zmianę.
