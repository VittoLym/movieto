<template>
  <header class="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur-sm">
    <div class="mx-auto flex h-14 md:h-16 max-w-6xl items-center justify-between gap-8 px-4 md:px-8">
      <!-- Zone 1: Brand wordmark (single text element) -->
      <router-link
        to="/"
        class="font-display text-lg font-extrabold tracking-tight text-ink whitespace-nowrap shrink-0"
      >
        MoVi(e)tto
      </router-link>

      <!-- Zone 2: Clean single-line text nav links -->
      <nav class="hidden md:flex items-center gap-7" aria-label="Navegación principal">
        <router-link
          v-for="item in navItems"
          :key="item.name"
          :to="item.to"
          class="relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
          :class="item.active ? 'text-ink' : 'text-ink-secondary hover:text-ink'"
        >
          {{ item.label }}
          <span
            v-if="item.active"
            class="absolute inset-x-0 -bottom-[21px] h-[2px] bg-accent"
            aria-hidden="true"
          ></span>
        </router-link>
      </nav>

      <!-- Zone 3: Single primary action -->
      <button
        type="button"
        class="inline-flex min-h-[38px] items-center justify-center rounded-md bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover whitespace-nowrap shrink-0"
        @click="openModal()"
      >
        <span class="md:hidden">Anotar</span>
        <span class="hidden md:inline">Anotar película</span>
      </button>
    </div>
  </header>
</template>

<script setup>
import { useNavigation } from '@/composable/useNavigation'
import { useLogModal } from '@/composable/useLogModal'

const { navItems } = useNavigation()
const { openModal } = useLogModal()
</script>
