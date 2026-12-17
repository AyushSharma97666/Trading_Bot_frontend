# Swing Trade Frontend

React + Vite UI for the Trading Platform backend, with two pages (React
Router):

- **Top Stocks** (`/`) - the day's strongest stocks, filtered by one of
  three lists (new 52-week highs on NSE, a chosen index's stocks near
  their high, or 2026 IPO stocks), each with a candlestick + 200-day EMA
  chart.
- **Screener Matrix** (`/matrix`, `/matrix/:symbol`) - look up any NSE
  symbol's full Screener fundamentals matrix (7 Yes/No checks, latest
  value vs. benchmark). Reached either by searching a symbol directly or
  by clicking "View screener matrix" on a Top Stocks card. Below the
  matrix, a **Concall Summary** card shows the AI-extracted summary of the
  company's latest earnings-call transcript and investor presentation.

Theme: a navy + warm-gold financial-dashboard palette (Fraunces display
font, Inter body font), defined as CSS custom properties in
`src/index.css` and mapped into Tailwind in `tailwind.config.js`. Light
by default, switching to a charcoal dark mode under the reader's system
preference. Gain/loss colors stay fixed green/red in both themes.

## Backend

Talks to the Trading Platform API (same Lambda as
`aws webpage/lambda/standalone_lambda_function.py`) at a URL you provide
via the `VITE_API_BASE_URL` env var - see [Setup](#setup). This repo is
public, so the actual URL is never committed here; ask a maintainer for
it, or find it in the AWS API Gateway console.

Routes used:

- `GET /top-stocks?source=&index=&minChange=&topN=`
  - `source`: `52w` (new 52-week highs, NSE), `index` (stocks in a
    chosen index near their high - requires `index`, e.g. `NIFTY 500`),
    or `ipo` (2026 IPO stocks).
  - `minChange`: minimum today's % change (`0`, `1`, `2`, `3`).
  - `topN`: how many stocks to return (`5`, `10`, `15`, `25`).
- `GET /screener/{symbol}`

The Concall Summary card uses a second, separate API
(`lambdas/concall_insights_api`), set via `VITE_CONCALL_API_BASE_URL`:

- `GET /concalls/{symbol}` - `404` means the company has no extracted
  concall yet, which the page shows as a neutral message. The matrix and
  the concall summary load independently, so one failing never hides the
  other.

Both are public, read-only endpoints, not secrets, but the base URLs live
in `.env` (gitignored) rather than in the source so each environment
(local, staging, Amplify, ...) can point at its own stage without a code
change.

## Setup

```bash
npm install
cp .env.example .env   # then set both API URLs in .env
npm run dev            # start the dev server
npm run build           # production build
npm run lint             # oxlint
npm test                 # vitest
```

### Environment variables

| Variable            | Required | Description                                                                      |
| -------------------- | -------- | --------------------------------------------------------------------------------- |
| `VITE_API_BASE_URL`  | Yes      | Base URL of the Trading Platform API (no trailing slash). Not committed anywhere - set it in your local `.env` and, for the deployed site, in Amplify's environment variables (see [Deploy](#deploy-aws-amplify)). |
| `VITE_CONCALL_API_BASE_URL` | For the Concall Summary | Base URL of the concall insights API, including the stage: `https://<api-id>.execute-api.<region>.amazonaws.com/dev` (no trailing slash, no `/concalls`). If unset, only the Concall Summary shows an error. |

If `VITE_API_BASE_URL` is unset, API calls fail with a friendly "VITE_API_BASE_URL is not
set" error instead of silently hitting the wrong backend.

## Deploy (AWS Amplify)

This is a static Vite build (no server needed), deployed from the
GitHub repo via Amplify Hosting.

1. **Connect the repo.** In the [Amplify console](https://console.aws.amazon.com/amplify/),
   *New app → Host web app → GitHub*, authorize access, and pick this
   repo and branch. If the repo root isn't `newFrontend/`, set
   **App settings → General → Monorepo** and point it at the
   `newFrontend` subfolder.
2. **Build settings.** Amplify should auto-detect the included
   `amplify.yml` (Vite build, `dist` as the output directory). If it
   generates its own instead, make sure it builds with `npm run build`
   and publishes `dist`.
3. **Environment variables.** Before the first build, go to
   **App settings → Environment variables** and add `VITE_API_BASE_URL`
   and `VITE_CONCALL_API_BASE_URL` with the real API URLs. Vite only reads env vars at build time, so a
   value added after a deploy needs a new build (redeploy) to take
   effect. Never put the real value in a committed file.
4. **SPA routing rewrite.** The app has client-side routes
   (`/matrix/:symbol`) that aren't real files, so a direct load or
   refresh on them needs a rewrite. In **App settings → Rewrites and
   redirects**, add:
   - Source: `</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json)$)([^.]+$)/>`
   - Target: `/index.html`
   - Type: `200 (Rewrite)`
5. **Deploy.** Save and deploy (or push a commit) - Amplify builds and
   gives you an `https://<branch>.<app-id>.amplifyapp.com` URL. Add a
   custom domain under **App settings → Domain management** if needed.

Every push to the connected branch triggers a new build automatically.

## Project structure

```
src/
  api/httpClient.js            Shared fetch + error handling
  api/tradingApi.js            API client (fetchTopStocks, fetchScreenerMatrix)
  api/concallApi.js            API client (fetchConcallInsights)
  components/
    NavBar.jsx                 Top Stocks / Screener Matrix navigation
    FiltersPanel.jsx           Source / index / min-change / top-N filters
    StockCard.jsx              Candlestick + EMA chart, badges, link into the matrix page
    ScreenerMatrixTable.jsx    Fundamentals checks table for one symbol
    ConcallSummary.jsx         Loads one symbol's concall summary (loading/empty/error states)
    ConcallSummaryCard.jsx     Transcript / Presentation tabs and summary sections
    Badge.jsx, badges.js       Small colored-pill badges + their color logic
  pages/
    TopStocks/TopStocks.jsx
    ScreenerMatrix/ScreenerMatrixPage.jsx
  utils/normalizeSymbol.js     Cleans up symbol search input
  utils/concallSummary.js      Which concall sections, tab, badge and message to show
  test/                        vitest unit tests (badge logic, API clients, symbol normalizing, concall summary logic)
```
