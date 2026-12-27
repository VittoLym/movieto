<template>
  <div class="relative aspect-[2/3] w-full overflow-hidden rounded-md bg-surface-muted border border-line select-none">
    <!-- Loading shimmer while real image fetches -->
    <div v-if="src && !loaded && !errored" class="absolute inset-0 skeleton"></div>

    <!-- Real poster -->
    <img
      v-if="src && !errored"
      :src="src"
      :alt="`Póster de ${title}`"
      referrerpolicy="no-referrer"
      loading="lazy"
      class="h-full w-full object-cover transition-opacity duration-200"
      :class="loaded ? 'opacity-100' : 'opacity-0'"
      @load="loaded = true"
      @error="onError"
    />

    <!-- Typographic fallback when missing or failed -->
    <div
      v-else
      class="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#F4F4F6] via-[#ECECEF] to-[#E2E2E7] p-3 text-ink"
      role="img"
      :aria-label="`Sin póster disponible para ${title}`"
    >
      <div class="flex items-center justify-between text-ink-muted">
        <svg class="h-4 w-4 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="M7 4v16M17 4v16M2 12h20M2 8h5M2 16h5M17 8h5M17 16h5" />
        </svg>
        <span v-if="year" class="font-mono text-[11px] tabular-nums">{{ year }}</span>
      </div>
      <div>
        <p class="font-display text-xs font-semibold leading-snug text-ink line-clamp-3">
          {{ title }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  src: {
    type: String,
    default: '',
  },
  title: {
    type: String,
    required: true,
  },
  year: {
    type: [String, Number],
    default: '',
  },
})

const loaded = ref(false)
const errored = ref(false)

watch(
  () => props.src,
  () => {
    loaded.value = false
    errored.value = false
  }
)

function onError() {
  errored.value = true
  loaded.value = false
}
</script>
