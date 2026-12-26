# Link kampanii `/get`

Jeden link do reklam i kampanii. Strona rozpoznaje urządzenie i od razu otwiera właściwy sklep, a sklep dostaje znacznik kampanii. Dzięki temu w statystykach widać, skąd przyszły instalacje.

```
https://tripletalk.app/get/?s=<źródło>&c=<kampania>[&m=<typ>][&a=<reklama>]
```

## Parametry

| Parametr | Znaczenie      | Domyślnie    | Przykład                           |
| -------- | -------------- | ------------ | ---------------------------------- |
| `s`      | źródło ruchu   | `link`       | `tiktok`, `meta`, `szkoly`, `qr`   |
| `c`      | nazwa kampanii | taka jak `s` | `weekend_1204`, `grudzien`         |
| `m`      | typ ruchu      | `paid`       | `paid`, `email`, `print`, `social` |
| `a`      | reklama        | brak         | `c1`, `c2`                         |

Wartości są oczyszczane: zostają tylko małe litery, cyfry, `_` i `-`, najwyżej 30 znaków. Wielkie litery zamieniają się na małe.

## Dokąd trafia użytkownik

| Urządzenie                                              | Cel                                                      | Znacznik                                                                  |
| ------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------- |
| iPhone, iPad (też iPadOS z „komputerowym” user agentem) | App Store                                                | `ct=<s>_<c>_<a>` (maks. 40 znaków), `pt=128482616`                        |
| Android                                                 | Google Play                                              | `referrer=utm_source=<s>&utm_medium=<m>&utm_campaign=<c>&utm_content=<a>` |
| komputer i inne                                         | zostaje na stronie z przyciskami App Store i Google Play | te same linki co wyżej                                                    |

Ukośnik po `get` jest ważny: bez niego dochodzi jedno dodatkowe przekierowanie.

Na telefonie widać najpierw tylko krótki komunikat. Sklep otwiera się zaraz po wczytaniu strony (najpóźniej po 1,5 s). Jeśli się nie otworzy albo ktoś wróci na stronę, pojawia się jeden przycisk do właściwego sklepu.

Strona nie ma Google Analytics ani piksela Meta, więc wejść na nią nie widać w GA4 strony.

Działa też w przeglądarkach wbudowanych w aplikacje (TikTok, Instagram, Facebook), bo rozpoznaje system po user agencie.

## Gdzie zobaczyć wyniki

- **App Store:** App Store Connect → App Analytics → Acquisition → Campaigns, kampania `<s>_<c>`. Apple liczy tylko użytkowników, którzy zgodzili się udostępniać dane twórcom, i pokazuje dane z opóźnieniem.
- **Google Play:** Play Console → statystyki pozyskiwania użytkowników, oraz GA4/Firebase (projekt `lexigo-b2aee`) jako źródło i kampania pierwszego użytkownika.

## Przykłady

| Kampania                    | Link                                                     |
| --------------------------- | -------------------------------------------------------- |
| TikTok, weekend 4–6.12.2026 | `https://tripletalk.app/get/?s=tiktok&c=weekend_1204`    |
| Meta, grudzień              | `https://tripletalk.app/get/?s=meta&c=grudzien`          |
| Mailing do szkół            | `https://tripletalk.app/get/?s=szkoly&m=email&c=styczen` |
| Ulotka z kodem QR           | `https://tripletalk.app/get/?s=qr&m=print&c=ulotka`      |

Nazwę kampanii zapisz także w notatkach kampanii, żeby potem łatwo porównać wyniki.

## Kod

- `src/lib/store-redirect.ts`: wykrywanie systemu, oczyszczanie parametrów, budowa linków do sklepów.
- `src/scripts/store-redirect.ts`: skrypt strony, czyta parametry z adresu i przekierowuje.
- `src/pages/get.astro`: strona z logo i przyciskami (dla komputera i gdy przekierowanie się nie uda).
- `test/store-redirect.test.ts`: testy.
- `public/_headers`: `/get*` ma `no-store` (cel zależy od urządzenia) i `noindex`. Strony nie ma w `sitemap.xml`.
- Strona główna ma własne linki do sklepów ze znacznikiem `website` (`src/components/StoreButtons.astro`). `/get` ich nie zmienia.
