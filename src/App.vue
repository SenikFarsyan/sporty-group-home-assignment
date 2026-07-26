<script setup lang="ts">
import { onMounted } from 'vue'
import { useLeaguesStore } from '@/stores/leagues'
import LeagueFilters from '@/components/LeagueFilters.vue'
import LeagueList from '@/components/LeagueList.vue'

const store = useLeaguesStore()

onMounted(() => {
  store.loadLeagues()
})
</script>

<template>
  <div class="page">
    <header class="header">
      <h1>Sports Leagues</h1>
      <p class="subtitle">
        Browse leagues, filter by name or sport, click one for its season badge.
      </p>
    </header>

    <main>
      <LeagueFilters
        v-model:search="store.searchQuery"
        v-model:sport="store.selectedSport"
        :sports="store.sports"
      />
      <LeagueList
        :leagues="store.filteredLeagues"
        :total="store.leagues.length"
        :status="store.listStatus"
        @retry="store.loadLeagues"
      />
    </main>
  </div>
</template>

<style scoped>
.page {
  max-width: 64rem;
  margin: 0 auto;
  padding: var(--space-6) var(--space-4) var(--space-8);
}

.header {
  margin-bottom: var(--space-6);
}

h1 {
  font-size: 1.75rem;
  letter-spacing: -0.02em;
}

.subtitle {
  color: var(--color-text-muted);
  margin-top: var(--space-1);
}
</style>
