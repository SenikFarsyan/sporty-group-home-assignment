import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import LeagueCard from '../LeagueCard.vue'
import SeasonBadge from '../SeasonBadge.vue'
import { useLeaguesStore } from '@/stores/leagues'
import { clearCache } from '@/utils/promiseCache'
import type { League } from '@/types'

const LEAGUE: League = {
  idLeague: '4328',
  strLeague: 'English Premier League',
  strSport: 'Soccer',
  strLeagueAlternate: 'Premier League, EPL, England',
}

const fetchMock = vi.fn()
vi.stubGlobal('fetch', fetchMock)

function mountCard() {
  return mount(LeagueCard, {
    props: { league: LEAGUE },
    global: { plugins: [createPinia()] },
  })
}

beforeEach(() => {
  setActivePinia(createPinia())
  clearCache()
  fetchMock.mockReset()
  fetchMock.mockResolvedValue({
    ok: true,
    json: () =>
      Promise.resolve({ seasons: [{ strSeason: '1992-1993', strBadge: 'https://x/b.png' }] }),
  })
})

describe('LeagueCard', () => {
  it('renders the three display fields', () => {
    const wrapper = mountCard()
    expect(wrapper.text()).toContain('English Premier League')
    expect(wrapper.text()).toContain('Soccer')
    expect(wrapper.text()).toContain('Premier League, EPL, England')
  })

  it('is collapsed initially and expands on click, loading the badge', async () => {
    const wrapper = mountCard()
    const store = useLeaguesStore()
    expect(wrapper.findComponent(SeasonBadge).exists()).toBe(false)

    await wrapper.get('button').trigger('click')

    expect(wrapper.get('button').attributes('aria-expanded')).toBe('true')
    expect(wrapper.findComponent(SeasonBadge).exists()).toBe(true)
    expect(store.badges.get('4328')?.status).toBe('loading')
  })

  it('collapses on second click without refetching on re-expand', async () => {
    const wrapper = mountCard()
    const button = wrapper.get('button')

    await button.trigger('click')
    await button.trigger('click')
    expect(wrapper.findComponent(SeasonBadge).exists()).toBe(false)

    await button.trigger('click')
    expect(wrapper.findComponent(SeasonBadge).exists()).toBe(true)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
