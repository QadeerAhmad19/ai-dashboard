# Global AI Development Dashboard

React + Vite + Recharts + React Leaflet + Tailwind v4. Data: World Bank API and Our World in Data (CSV).

## Run locally
    npm install
    npm run dev

## Deploy to Vercel
1. Push this folder to a GitHub repo.
2. vercel.com -> Add New Project -> import the repo. Framework preset: Vite (auto-detected).
3. Deploy. `api/owid.js` becomes a serverless proxy used automatically if the browser can't fetch OWID directly.
Or via CLI: `npm i -g vercel && vercel`.

## Notes
- OWID slugs live in `src/data.js` (`OWID`). If a panel says "Data unavailable", open
  ourworldindata.org, find the chart, and copy the slug from its URL.
- Country filter/year/indicator filters drive every chart. Missing values are skipped, and the
  latest value at or before the chosen year is used.
