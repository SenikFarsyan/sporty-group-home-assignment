<script setup lang="ts">
import { ref } from 'vue'
import type { League } from '@/types'
import { useLeaguesStore } from '@/stores/leagues'
import SeasonBadge from './SeasonBadge.vue'

const props = defineProps<{
  league: League
}>()

const store = useLeaguesStore()
const expanded = ref(false)

function toggle() {
  expanded.value = !expanded.value
  if (expanded.value) {
    store.loadBadge(props.league.idLeague)
  }
}
</script>

<template>
  <article class="card">
    <button
      class="card-toggle"
      type="button"
      :aria-expanded="expanded"
      @click="toggle"
    >
      <h2 class="name">{{ league.strLeague }}</h2>
      <span class="sport">{{ league.strSport }}</span>
      <p v-if="league.strLeagueAlternate" class="alternate">
        {{ league.strLeagueAlternate }}
      </p>
    </button>
    <SeasonBadge v-if="expanded" :league-id="league.idLeague" />
  </article>
</template>

<style scoped>
.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  overflow: hidden;
  transition: border-color 0.15s;
}

.card:hover {
  border-color: var(--color-primary);
}

.card-toggle {
  display: block;
  width: 100%;
  padding: var(--space-4);
  text-align: left;
  background: none;
  border: 0;
  cursor: pointer;
}

.card-toggle:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: -2px;
}

.name {
  font-size: 1.05rem;
  font-weight: 600;
  line-height: 1.3;
}

.sport {
  display: inline-block;
  margin-top: var(--space-2);
  padding: 0 var(--space-2);
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-primary);
  background: var(--color-primary-soft);
  border-radius: 999px;
}

.alternate {
  margin-top: var(--space-2);
  font-size: 0.85rem;
  color: var(--color-text-muted);
}
</style>
