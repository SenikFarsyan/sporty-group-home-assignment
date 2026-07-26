<script setup lang="ts">
import type { League } from '@/types'
import type { ListStatus } from '@/stores/leagues'
import LeagueCard from './LeagueCard.vue'

defineProps<{
  leagues: League[]
  total: number
  status: ListStatus
}>()

defineEmits<{
  retry: []
}>()
</script>

<template>
  <p v-if="status === 'loading' || status === 'idle'" class="message" role="status">
    Loading leagues…
  </p>

  <div v-else-if="status === 'error'" class="message" role="alert">
    <p>Couldn’t load leagues. Please check your connection.</p>
    <button class="retry" type="button" @click="$emit('retry')">Try again</button>
  </div>

  <p v-else-if="leagues.length === 0" class="message" role="status">
    No leagues match your filters.
  </p>

  <template v-else>
    <p class="count" role="status">Showing {{ leagues.length }} of {{ total }} leagues</p>
    <ul class="grid">
      <li v-for="league in leagues" :key="league.idLeague">
        <LeagueCard :league="league" />
      </li>
    </ul>
  </template>
</template>

<style scoped>
.message {
  padding: var(--space-8) var(--space-4);
  text-align: center;
  color: var(--color-text-muted);
}

.retry {
  margin-top: var(--space-3);
  padding: var(--space-2) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-surface);
  cursor: pointer;
}

.retry:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.count {
  margin-bottom: var(--space-3);
  font-size: 0.875rem;
  color: var(--color-text-muted);
}

.grid {
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(17.5rem, 1fr));
  gap: var(--space-4);
  /* Grid items stretch to the tallest item in the row by default, which
     would visually "expand" every card whenever a sibling shows its badge. */
  align-items: start;
}
</style>
