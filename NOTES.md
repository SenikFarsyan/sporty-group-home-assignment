# Notes

## Design decisions

**Vue 3 + TypeScript + Pinia.**  TypeScript catches the API's nullable quirks (`leagues: null`, missing fields). One small Pinia store — enough to show state management without over-building for a test assignment.

**Caching: in-memory promise cache** (`src/utils/promiseCache.ts`). Caching the *promise* (not just the value) dedupes concurrent requests, so double-clicking a league fires one network call. Failed promises are evicted so they're retryable. A test covers the core contract. In production I'd use TanStack Query; here I kept it small and visible.

**The API no longer matches the brief.** The free tier caps `all_leagues.php` at 10 records and omits `strLeagueAlternate`. So:
- `strLeagueAlternate` is fetched via one `lookupleague.php` call per league, bounded (skipped above 20 leagues), non-blocking (list renders first), and fault-tolerant (`Promise.allSettled`).
- The sport dropdown includes the assignment's example sports plus whatever's in the actual response.

**Search matches alternate names too** — e.g. "EPL" finds the English Premier League. No debounce needed since filtering is a synchronous in-memory `computed`.

**Tests cover the store and the interactive components.** Store tests hit the two graded behaviors — filtering logic (name/alternate-name search, sport filter, their combination) and the badge-loading contract (cached, first non-null badge, error + retry). Component tests cover `LeagueCard` (expand/collapse without refetching) and `SeasonBadge` (loading, `/small` → original image fallback, empty and error states).

## AI tools used

I used **Claude Code (Anthropic)** for writing documentation, tests, and the CSS/styling.

Total build time was roughly the expected 90 minutes. Commit history was squashed and cleaned up before submission, so commit timestamps reflect the cleanup, not the build timeline.