<template>
  <div v-if="mode === 'list'" class="divide-y divide-line border-t border-b border-line" aria-busy="true" aria-label="Cargando películas">
    <div v-for="n in count" :key="n" class="flex items-start gap-4 py-4">
      <div class="w-12 sm:w-14 aspect-[2/3] rounded-md skeleton shrink-0"></div>
      <div class="min-w-0 flex-1 space-y-2.5 pt-1">
        <div class="h-4 w-2/5 max-w-[220px] rounded skeleton"></div>
        <div class="h-3 w-1/3 max-w-[160px] rounded skeleton"></div>
        <div class="h-3 w-4/5 max-w-[420px] rounded skeleton"></div>
      </div>
      <div class="hidden sm:flex items-center gap-3 pt-1 shrink-0">
        <div class="h-5 w-14 rounded skeleton"></div>
        <div class="h-8 w-16 rounded-md skeleton"></div>
      </div>
    </div>
  </div>

  <div v-else class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-8" aria-busy="true" aria-label="Cargando películas">
    <div v-for="n in count" :key="n" class="flex flex-col">
      <div class="aspect-[2/3] w-full rounded-md skeleton mb-3"></div>
      <div class="h-4 w-4/5 rounded skeleton mb-2"></div>
      <div class="h-3 w-1/2 rounded skeleton mb-2.5"></div>
      <div class="h-3 w-full rounded skeleton"></div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  count: {
    type: Number,
    default: 8,
  },
  mode: {
    type: String,
    default: 'grid', // 'grid' | 'list'
  },
})
</script>
