<template>
  <div
    class="rounded-lg border border-line bg-surface px-6 py-10 md:py-12 text-center"
    :class="compact ? 'px-5 py-6 text-left flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4' : ''"
    role="status"
  >
    <div :class="compact ? 'flex items-start gap-3.5' : 'flex flex-col items-center'">
      <!-- Minimal inline line-art icon -->
      <div
        class="flex shrink-0 items-center justify-center rounded-md border border-line bg-canvas text-ink-secondary"
        :class="compact ? 'h-9 w-9' : 'h-11 w-11 mb-4'"
        aria-hidden="true"
      >
        <!-- Offline / network -->
        <svg v-if="variant === 'offline' || variant === 'timeout'" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M1 1l22 22" />
          <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55" />
          <path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39" />
          <path d="M10.71 5.05A16 16 0 0 1 22.58 9" />
          <path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88" />
          <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
          <line x1="12" y1="20" x2="12.01" y2="20" />
        </svg>
        <!-- Auth -->
        <svg v-else-if="variant === 'auth'" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
        <!-- Error / not-found -->
        <svg v-else-if="variant === 'error' || variant === 'not-found'" class="h-5 w-5 text-status-err" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        <!-- Empty -->
        <svg v-else class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="M7 4v16M17 4v16M2 12h20" />
        </svg>
      </div>

      <div :class="compact ? '' : 'max-w-md'">
        <h3 class="font-display text-base font-semibold text-ink">
          {{ title }}
        </h3>
        <p v-if="description" class="mt-1 text-sm leading-relaxed text-ink-secondary">
          {{ description }}
        </p>
      </div>
    </div>

    <div
      v-if="primaryLabel || secondaryLabel"
      class="flex flex-wrap items-center gap-2.5"
      :class="compact ? 'shrink-0' : 'justify-center mt-6'"
    >
      <button
        v-if="primaryLabel"
        type="button"
        class="inline-flex min-h-[40px] items-center justify-center rounded-md bg-ink px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-ink/85 whitespace-nowrap shrink-0"
        :class="accentPrimary ? 'bg-accent hover:bg-accent-hover' : ''"
        @click="$emit('primary')"
      >
        {{ primaryLabel }}
      </button>
      <button
        v-if="secondaryLabel"
        type="button"
        class="inline-flex min-h-[40px] items-center justify-center rounded-md border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-muted whitespace-nowrap shrink-0"
        @click="$emit('secondary')"
      >
        {{ secondaryLabel }}
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  variant: {
    type: String,
    default: 'empty', // 'offline' | 'timeout' | 'error' | 'auth' | 'not-found' | 'empty'
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  primaryLabel: {
    type: String,
    default: '',
  },
  secondaryLabel: {
    type: String,
    default: '',
  },
  accentPrimary: {
    type: Boolean,
    default: false,
  },
  compact: {
    type: Boolean,
    default: false,
  },
})

defineEmits(['primary', 'secondary'])
</script>
