import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useLeaguesStore } from '../leagues'
import { clearCache } from '@/utils/promiseCache'
import type { League, Season } from '@/types'

const LEAGUES: League[] = [
  {
    idLeague: '4328',
    strLeague: 'English Premier League',
    strSport: 'Soccer',
    strLeagueAlternate: 'Premier League, EPL, England',
  },
  { idLeague: '4387', strLeague: 'NBA', strSport: 'Basketball', strLeagueAlternate: null },
  { idLeague: '4370', strLeague: 'Formula 1', strSport: 'Motorsport' },
]

const SEASONS: Season[] = [
  { strSeason: '1992-1993', strBadge: null },
  { strSeason: '1993-1994', strBadge: 'https://example.com/badge.png' },
]

function jsonResponse(body: unknown) {
  return { ok: true, json: () => Promise.resolve(body) }
}

const fetchMock = vi.fn()
vi.stubGlobal('fetch', fetchMock)

beforeEach(() => {
  setActivePinia(createPinia())
  clearCache()
  fetchMock.mockReset()
})

describe('filteredLeagues', () => {
  function storeWithLeagues() {
    const store = useLeaguesStore()
    store.leagues = LEAGUES
    return store
  }

  it('returns all leagues when no filters are set', () => {
    expect(storeWithLeagues().filteredLeagues).toHaveLength(3)
  })

  it('matches league name case-insensitively', () => {
    const store = storeWithLeagues()
    store.searchQuery = 'premier'
    expect(store.filteredLeagues.map((l) => l.strLeague)).toEqual(['English Premier League'])
  })

  it('matches alternate names, so "EPL" finds the Premier League', () => {
    const store = storeWithLeagues()
    store.searchQuery = 'EPL'
    expect(store.filteredLeagues.map((l) => l.strLeague)).toEqual(['English Premier League'])
  })

  it('handles leagues with missing or null alternate names', () => {
    const store = storeWithLeagues()
    store.searchQuery = 'nba'
    expect(store.filteredLeagues.map((l) => l.strLeague)).toEqual(['NBA'])
  })

  it('combines search and sport filter with AND', () => {
    const store = storeWithLeagues()
    store.searchQuery = 'league'
    store.selectedSport = 'Basketball'
    expect(store.filteredLeagues).toHaveLength(0)

    store.selectedSport = 'Soccer'
    expect(store.filteredLeagues.map((l) => l.strLeague)).toEqual(['English Premier League'])
  })

  it('always offers the base sport options, merged with sports from the data', () => {
    const store = useLeaguesStore()
    store.leagues = [
      { idLeague: '1', strLeague: 'A', strSport: 'Soccer' },
      { idLeague: '2', strLeague: 'B', strSport: 'Ice Hockey' },
    ]
    expect(store.sports).toEqual(['Basketball', 'Ice Hockey', 'Motorsport', 'Soccer'])
  })
})

describe('loadBadge caching', () => {
  it('fetches once per league; repeat and concurrent calls hit the cache', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ seasons: SEASONS }))
    const store = useLeaguesStore()

    // Concurrent calls while the first request is in flight…
    await Promise.all([store.loadBadge('4328'), store.loadBadge('4328')])
    // …and a repeat call after it resolved.
    await store.loadBadge('4328')

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(store.badges.get('4328')).toEqual({
      status: 'ready',
      url: 'https://example.com/badge.png',
      season: '1993-1994',
    })
  })

  it('uses the first season that actually has a badge', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ seasons: SEASONS }))
    const store = useLeaguesStore()

    await store.loadBadge('4328')

    expect(store.badges.get('4328')?.season).toBe('1993-1994')
  })

  it('marks leagues without any badge as empty', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ seasons: null }))
    const store = useLeaguesStore()

    await store.loadBadge('4370')

    expect(store.badges.get('4370')).toEqual({ status: 'empty' })
  })

  it('records errors and allows a retry to refetch', async () => {
    fetchMock.mockRejectedValueOnce(new Error('network down'))
    const store = useLeaguesStore()

    await store.loadBadge('4328')
    expect(store.badges.get('4328')).toEqual({ status: 'error' })

    fetchMock.mockResolvedValue(jsonResponse({ seasons: SEASONS }))
    await store.loadBadge('4328')

    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(store.badges.get('4328')?.status).toBe('ready')
  })
})
