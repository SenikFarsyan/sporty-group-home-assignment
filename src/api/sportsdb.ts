import type {
  AllLeaguesResponse,
  League,
  LookupLeagueResponse,
  Season,
  SeasonsResponse,
} from '@/types'
import { dedupe } from './cache'

// TheSportsDB authenticates via a key segment in the URL. "3" is the public
// free-tier key from the assignment brief, so hardcoding it is intentional —
// there is nothing secret to hide behind an env var.
const BASE_URL = 'https://www.thesportsdb.com/api/v1/json/3'

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}/${path}`)
  if (!res.ok) {
    throw new Error(`TheSportsDB request failed: ${res.status} ${res.statusText}`)
  }
  return res.json() as Promise<T>
}

export function fetchAllLeagues(): Promise<League[]> {
  return dedupe('all_leagues', () =>
    getJson<AllLeaguesResponse>('all_leagues.php').then((r) => r.leagues ?? []),
  )
}

export function fetchLeagueDetails(id: string): Promise<League | null> {
  return dedupe(`league:${id}`, () =>
    getJson<LookupLeagueResponse>(`lookupleague.php?id=${id}`).then((r) => r.leagues?.[0] ?? null),
  )
}

export function fetchSeasonBadges(id: string): Promise<Season[]> {
  return dedupe(`badges:${id}`, () =>
    getJson<SeasonsResponse>(`search_all_seasons.php?badge=1&id=${id}`).then(
      (r) => r.seasons ?? [],
    ),
  )
}
