import { computed, reactive, ref } from 'vue'
import { defineStore } from 'pinia'
import { fetchAllLeagues, fetchLeagueDetails, fetchSeasonBadges } from '@/services/sportsDbService'
import type { BadgeState, League } from '@/types'

/**
 * The free tier omits strLeagueAlternate from all_leagues.php, so we recover
 * it with one lookupleague.php call per league. That fan-out is acceptable for
 * the free tier's 10-league cap but would not be for the premium ~3000-league
 * catalog (and would breach the 30 req/min rate limit), so it is bounded.
 */
const ENRICHMENT_MAX_LEAGUES = 20

export type ListStatus = 'idle' | 'loading' | 'ready' | 'error'

export const useLeaguesStore = defineStore('leagues', () => {
  const leagues = ref<League[]>([])
  const listStatus = ref<ListStatus>('idle')
  const searchQuery = ref('')
  const selectedSport = ref('')
  const badges = reactive(new Map<string, BadgeState>())

  /**
   * The assignment's example sports are always offered; sports found in the
   * data are merged in, so a richer catalog (premium key) stays filterable.
   */
  const BASE_SPORT_OPTIONS = ['Basketball', 'Motorsport', 'Soccer']
  const sports = computed(() =>
    [...new Set([...BASE_SPORT_OPTIONS, ...leagues.value.map((l) => l.strSport)])].sort((a, b) =>
      a.localeCompare(b),
    ),
  )

  /**
   * Search matches the league name and its alternate names ("EPL" should
   * find the English Premier League), combined with the sport filter.
   * Derived state: a single computed, nothing to keep in sync manually.
   */
  const filteredLeagues = computed(() => {
    const query = searchQuery.value.trim().toLowerCase()
    return leagues.value.filter((league) => {
      if (selectedSport.value && league.strSport !== selectedSport.value) return false
      if (!query) return true
      return (
        league.strLeague.toLowerCase().includes(query) ||
        (league.strLeagueAlternate ?? '').toLowerCase().includes(query)
      )
    })
  })

  async function loadLeagues(): Promise<void> {
    listStatus.value = 'loading'
    try {
      leagues.value = await fetchAllLeagues()
      listStatus.value = 'ready'
      void enrichWithAlternateNames()
    } catch {
      listStatus.value = 'error'
    }
  }

  /**
   * Best-effort, non-blocking: the list renders immediately from
   * all_leagues.php and alternate names stream in as lookups resolve.
   * A failed lookup simply leaves that league's alternate name absent.
   */
  async function enrichWithAlternateNames(): Promise<void> {
    if (leagues.value.length > ENRICHMENT_MAX_LEAGUES) return
    await Promise.allSettled(
      leagues.value.map(async (league) => {
        const details = await fetchLeagueDetails(league.idLeague)
        if (details?.strLeagueAlternate) {
          league.strLeagueAlternate = details.strLeagueAlternate
        }
      }),
    )
  }

  async function loadBadge(leagueId: string): Promise<void> {
    const current = badges.get(leagueId)
    // 'ready' and 'empty' are final; 'loading' is already in flight.
    // Only 'error' (or no entry) proceeds, so failures stay retryable.
    if (current && current.status !== 'error') return

    badges.set(leagueId, { status: 'loading' })
    try {
      const seasons = await fetchSeasonBadges(leagueId)
      const withBadge = seasons.find((s) => s.strBadge)
      badges.set(
        leagueId,
        withBadge
          ? { status: 'ready', url: withBadge.strBadge!, season: withBadge.strSeason }
          : { status: 'empty' },
      )
    } catch {
      badges.set(leagueId, { status: 'error' })
    }
  }

  return {
    leagues,
    listStatus,
    searchQuery,
    selectedSport,
    badges,
    sports,
    filteredLeagues,
    loadLeagues,
    loadBadge,
  }
})
