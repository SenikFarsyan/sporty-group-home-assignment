/**
 * TheSportsDB entities, reduced to the fields this app consumes.
 *
 * Note: the free-tier all_leagues.php response omits strLeagueAlternate
 * (it is only present on lookupleague.php), so the field is optional.
 */
export interface League {
  idLeague: string
  strLeague: string
  strSport: string
  strLeagueAlternate?: string | null
}

export interface Season {
  strSeason: string
  strBadge: string | null
}

export interface AllLeaguesResponse {
  leagues: League[] | null
}

export interface LookupLeagueResponse {
  leagues: League[] | null
}

export interface SeasonsResponse {
  seasons: Season[] | null
}

export type BadgeStatus = 'loading' | 'ready' | 'empty' | 'error'

export interface BadgeState {
  status: BadgeStatus
  /** Badge image URL, set when status is 'ready'. */
  url?: string
  /** Season label the badge belongs to, e.g. "1992-1993". */
  season?: string
}
