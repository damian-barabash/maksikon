# Maksikon — strona (maksikon.pl)

Statyczna strona (SSG) dla Maksikon: fachowiec z dojazdem w Warszawie. React 19 + Vite 7 + `vite-react-ssg`, react-router 6, `motion`, własny CSS. Hosting: GitHub Pages.

## Uruchomienie

```bash
npm ci
npm run dev        # http://localhost:5173 (najpierw pobiera dane z Supabase)
npm run build      # dane → tsc → SSG → postbuild (sitemap, robots, 404)
npm run preview    # http://localhost:4317 — podgląd dist/
npm run qc         # zrzuty ekranu 390/1440 PL/EN/RU + kontrola przewijania w poziomie (wymaga `preview` i Google Chrome)
```

Inne skrypty:

- `npm run build:offline` — build bez pobierania danych (używa zapisanego `src/data/*.json`).
- `npm run images` — `assets/photos/*.jpg` → `public/img/*-{480,800,1200,1600}.webp` + `src/data/images.json`. Źródła i licencje są w `assets/photos/SOURCES.txt`.
- `npm run brand` — favicony, ikony PWA, `public/email/logo.png` (600 px) i `public/email/monogram.png` (192 px).
- `npm run og` — obrazki Open Graph 1200×630 w `public/og/` (wymaga Google Chrome).

## Dane

- **Build:** `tools/fetch-data.mjs` wywołuje RPC `public_site` i `public_masters`, a wynik zapisuje do `src/data/site.json` i `masters.json`. Pliki są w repo jako zapas: gdy sieć nie działa, build używa ostatniej wersji.
- **Runtime:** telefon, e-mail, godziny i opłata za dojazd są odświeżane z `public_site` (cache 10 min w sessionStorage), a lista fachowców z `public_masters`. Sekcja „Nasi fachowcy” nie pojawia się, gdy lista jest pusta. Dane testowe są tylko w trybie dev pod `?mock=masters`.
- **Edge Function `api`:** akcje `estimate`, `ticket` (krok 1), `update`, `slots` i `ping` (krok 2, `/zgloszenie/`) oraz `apply` (`/praca/`).
- **Klucz:** używamy wyłącznie klucza publikowalnego (publiczny z założenia). Nigdy nie wpisuj tu kluczy service/secret.

Workflow buduje stronę przy każdym pushu do `main` i co noc, żeby pobrać zmiany z panelu, np. w cenniku albo w dzielnicach.

## Deploy — GitHub Pages

1. Wypchnij repo na GitHub (gałąź `main`).
2. W **Settings → Pages → Build and deployment → Source** wybierz **GitHub Actions**.
3. W **Settings → Pages → Custom domain** wpisz `maksikon.pl`. Plik `public/CNAME` już to zawiera. Po weryfikacji DNS zaznacz **Enforce HTTPS**.

### DNS (u rejestratora domeny)

| Typ   | Nazwa | Wartość                    |
|-------|-------|----------------------------|
| A     | @     | 185.199.108.153            |
| A     | @     | 185.199.109.153            |
| A     | @     | 185.199.110.153            |
| A     | @     | 185.199.111.153            |
| AAAA  | @     | 2606:50c0:8000::153 (opcjonalnie, także …8001/8002/8003::153) |
| CNAME | www   | `<użytkownik>.github.io`   |

Panel stoi pod `work.maksikon.pl` (CNAME → `<użytkownik>.github.io`, osobne repo).

## Struktura

```
src/
  main.tsx, routes.tsx         wejście SSG; trasy PL / EN (/en/) / RU (/ru/)
  components/                  Layout (nagłówek, tab bar, stopka), EstimateForm (krok 1), ui (przyciski, sheet, chipy…), sections, Seo, Cookies, Flags
  pages/                       Home, Prices, Category, Landing, AreaPage, AreasIndex, Request (krok 2), Status, Careers, Legal, NotFound
  content/                     treści landingów, dzielnic, FAQ, dokumenty prawne (PL/EN/RU)
  i18n/                        słowniki pl / en / ru
  lib/                         api, ścieżki, schema.org, formatowanie, godziny, storage
  styles/                      base.css, components.css, pages.css
tools/                         fetch-data, postbuild, build-images, brand-assets, og-images, qc
```
