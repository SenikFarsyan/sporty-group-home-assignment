# Sports Leagues

A single-page app that lists sports leagues from [TheSportsDB](https://www.thesportsdb.com/free_sports_api), with search, a sport filter, and click-to-reveal season badges.

Built with **Vue 3 + TypeScript + Pinia + Vite**, tested with **Vitest**.

**Live demo:** <https://senikfarsyan.github.io/sporty-group-home-assignment/>

Design decisions and AI tool usage are documented in [NOTES.md](./NOTES.md).

## Running it

Requires Node `^22.18.0 || >=24` (developed on Node 24).

```sh
npm install
npm run dev        # http://localhost:5173
```

Other commands:

```sh
npm run test:unit  # Vitest (10 tests: filtering + caching contract)
npm run build      # type-check + production build
npm run preview    # serve the production build locally
```

No environment variables are needed — TheSportsDB's free tier authenticates with the public key `3` in the URL path, so there is nothing secret to configure.

## Features

- Fetches and displays all leagues (`strLeague`, `strSport`, `strLeagueAlternate`)
- Search filters by league name **and alternate names** — typing "EPL" finds the English Premier League
- Sport dropdown (example sports plus any found in the data), AND-combined with search
- Clicking a league reveals its season badge (first season with a badge); clicking again collapses it
- All API responses are cached in memory — repeat and concurrent requests for the same resource produce exactly one network call (open DevTools and click a league twice to verify)
- Loading, error-with-retry, and empty states for both the list and each badge
- Responsive grid layout; cards are real buttons (keyboard accessible, `aria-expanded`)

## A note on the free-tier API

As of July 2026, TheSportsDB's free tier caps `all_leagues.php` at **10 records** (all Soccer) and strips the `strLeagueAlternate` field — the documented free limit is 10 vs 3000 for premium. This app recovers alternate names with one `lookupleague.php` call per league, bounded and fault-tolerant (see NOTES.md), and derives the sport dropdown from the response, so the UI stays correct for both the current truncated data and the full premium catalog.
