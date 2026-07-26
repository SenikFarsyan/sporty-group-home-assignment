<script setup lang="ts">
import { computed, ref } from 'vue'
import { useLeaguesStore } from '@/stores/leagues'

const props = defineProps<{
  leagueId: string
}>()

const store = useLeaguesStore()
const badge = computed(() => store.badges.get(props.leagueId))

// Badge originals can be large and arbitrarily sized; TheSportsDB serves a
// 250px version by appending /small. If that variant is missing, fall back
// to the original before giving up.
const useOriginal = ref(false)
const failed = ref(false)

function onError() {
  if (useOriginal.value) {
    failed.value = true
  } else {
    useOriginal.value = true
  }
}
</script>

<template>
  <div class="badge-area">
    <p v-if="!badge || badge.status === 'loading'" class="state" role="status">
      Loading badge…
    </p>
    <p v-else-if="badge.status === 'empty'" class="state">No badge available</p>
    <p v-else-if="badge.status === 'error' || failed" class="state" role="alert">
      Couldn’t load badge
    </p>
    <template v-else>
      <img
        class="badge-img"
        :src="useOriginal ? badge.url : `${badge.url}/small`"
        :alt="`Season badge, ${badge.season}`"
        @error="onError"
      />
      <span class="season">{{ badge.season }}</span>
    </template>
  </div>
</template>

<style scoped>
/* Fixed height so cards don't jump between loading and loaded states,
   regardless of the source image's dimensions. */
.badge-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  height: 11rem;
  padding: var(--space-4);
  border-top: 1px solid var(--color-border);
  background: var(--color-bg);
}

.badge-img {
  max-height: 7.5rem;
  object-fit: contain;
}

.state,
.season {
  font-size: 0.85rem;
  color: var(--color-text-muted);
}
</style>
