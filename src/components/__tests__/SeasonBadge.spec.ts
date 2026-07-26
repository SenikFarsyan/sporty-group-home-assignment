import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import SeasonBadge from '../SeasonBadge.vue'
import { useLeaguesStore } from '@/stores/leagues'
import type { BadgeState } from '@/types'

function mountBadge(state?: BadgeState) {
  const pinia = createPinia()
  setActivePinia(pinia)
  if (state) {
    useLeaguesStore().badges.set('4328', state)
  }
  return mount(SeasonBadge, {
    props: { leagueId: '4328' },
    global: { plugins: [pinia] },
  })
}

beforeEach(() => {
  setActivePinia(createPinia())
})

describe('SeasonBadge', () => {
  it('shows a loading state until the badge is known', () => {
    expect(mountBadge().text()).toContain('Loading badge…')
    expect(mountBadge({ status: 'loading' }).text()).toContain('Loading badge…')
  })

  it('renders the /small image variant with the season label', () => {
    const wrapper = mountBadge({ status: 'ready', url: 'https://x/b.png', season: '1992-1993' })
    expect(wrapper.get('img').attributes('src')).toBe('https://x/b.png/small')
    expect(wrapper.text()).toContain('1992-1993')
  })

  it('falls back to the original image when /small fails, then to an error state', async () => {
    const wrapper = mountBadge({ status: 'ready', url: 'https://x/b.png', season: '1992-1993' })

    await wrapper.get('img').trigger('error')
    expect(wrapper.get('img').attributes('src')).toBe('https://x/b.png')

    await wrapper.get('img').trigger('error')
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.text()).toContain('Couldn’t load badge')
  })

  it('shows empty and error states', () => {
    expect(mountBadge({ status: 'empty' }).text()).toContain('No badge available')
    expect(mountBadge({ status: 'error' }).text()).toContain('Couldn’t load badge')
  })
})
