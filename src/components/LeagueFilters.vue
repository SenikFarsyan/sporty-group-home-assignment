<script setup lang="ts">
defineProps<{
  sports: string[]
}>()

// Filtering runs synchronously over the in-memory list, so the search input
// is intentionally not debounced — debouncing would only delay instant work.
const search = defineModel<string>('search', { required: true })
const sport = defineModel<string>('sport', { required: true })
</script>

<template>
  <div class="filters">
    <input
      v-model="search"
      class="search"
      type="search"
      placeholder="Search leagues by name…"
      aria-label="Search leagues by name"
    />
    <select v-model="sport" class="sport" aria-label="Filter by sport">
      <option value="">All sports</option>
      <option v-for="s in sports" :key="s" :value="s">{{ s }}</option>
    </select>
  </div>
</template>

<style scoped>
.filters {
  display: flex;
  gap: var(--space-3);
  margin-bottom: var(--space-6);
}

.search {
  flex: 1;
}

.search,
.sport {
  padding: var(--space-3) var(--space-4);
  font: inherit;
  color: inherit;
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}

/* Replace the native select arrow with a chevron that matches the design;
   the open options popup itself is OS-rendered and not stylable. */
.sport {
  appearance: none;
  min-width: 11rem;
  padding-right: var(--space-8);
  cursor: pointer;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5 6 6.5 11 1.5' fill='none' stroke='%23667085' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right var(--space-4) center;
}

.search:focus-visible,
.sport:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 1px;
}

/* Progressive enhancement: where customizable <select> is supported
   (Chromium 135+), render the options as an in-page popover anchored
   below the control instead of the OS-drawn popup. Other browsers
   simply keep their native picker. */
@supports (appearance: base-select) {
  .sport,
  .sport::picker(select) {
    appearance: base-select;
  }

  /* base-select adds its own arrow; we already draw one. */
  .sport::picker-icon {
    display: none;
  }

  .sport::picker(select) {
    margin-top: var(--space-1);
    padding: var(--space-1);
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    box-shadow: 0 8px 24px rgb(16 24 40 / 0.14);
  }

  .sport option {
    padding: var(--space-2) var(--space-3);
    border-radius: calc(var(--radius) - 4px);
    cursor: pointer;
  }

  .sport option:hover,
  .sport option:focus-visible {
    background: var(--color-primary-soft);
  }

  .sport option::checkmark {
    color: var(--color-primary);
  }
}

@media (max-width: 480px) {
  .filters {
    flex-direction: column;
  }
}
</style>
