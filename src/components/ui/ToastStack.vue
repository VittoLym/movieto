<template>
  <Teleport to="body">
    <div
      class="fixed bottom-16 md:bottom-5 right-4 z-[60] flex flex-col gap-2 pointer-events-none max-w-xs w-full"
      aria-live="polite"
    >
      <TransitionGroup name="dialog">
        <div
          v-for="item in toasts"
          :key="item.id"
          class="pointer-events-auto flex items-center justify-between gap-3 rounded-md border px-4 py-2.5 text-sm shadow-md"
          :class="
            item.tone === 'error'
              ? 'border-status-err/30 bg-status-err-soft text-status-err'
              : 'border-line bg-ink text-white'
          "
        >
          <span class="leading-snug">{{ item.message }}</span>
          <button
            type="button"
            class="opacity-70 hover:opacity-100 text-xs shrink-0"
            aria-label="Cerrar aviso"
            @click="dismiss(item.id)"
          >
            ✕
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup>
import { useToast } from '@/composable/useToast'
const { toasts, dismiss } = useToast()
</script>
