<template>
  <nav
    class="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 border-t border-line bg-surface/95 backdrop-blur-sm"
    aria-label="Navegación móvil"
  >
    <div class="grid h-full grid-cols-4">
      <router-link
        v-for="item in navItems"
        :key="item.name"
        :to="item.to"
        class="relative flex items-center justify-center text-xs font-medium transition-colors whitespace-nowrap"
        :class="item.active ? 'text-accent font-semibold' : 'text-ink-secondary hover:text-ink'"
      >
        <span
          v-if="item.active"
          class="absolute top-0 inset-x-5 h-[2px] bg-accent"
          aria-hidden="true"
        ></span>
        {{ item.label }}
      </router-link>
    </div>
  </nav>
</template>

<script setup>
import { useNavigation } from '@/composable/useNavigation'
const { navItems } = useNavigation()
</script>
