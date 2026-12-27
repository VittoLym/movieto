<template>
  <div class="space-y-10" aria-busy="true" aria-label="Cargando ficha de película">
    <div class="h-4 w-28 rounded skeleton"></div>

    <div class="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
      <!-- Poster -->
      <div class="md:col-span-4 lg:col-span-3">
        <div class="w-48 md:w-full aspect-[2/3] rounded-md skeleton"></div>
      </div>

      <!-- Content -->
      <div class="md:col-span-8 lg:col-span-9 space-y-6">
        <div class="space-y-3">
          <div class="h-9 w-3/4 max-w-md rounded skeleton"></div>
          <div class="h-4 w-1/2 max-w-xs rounded skeleton"></div>
        </div>

        <div class="space-y-2 max-w-2xl">
          <div class="h-4 w-full rounded skeleton"></div>
          <div class="h-4 w-11/12 rounded skeleton"></div>
          <div class="h-4 w-3/5 rounded skeleton"></div>
        </div>

        <!-- Personal note editor skeleton -->
        <div class="border-t border-line pt-6 space-y-5 max-w-2xl">
          <div class="h-4 w-36 rounded skeleton"></div>
          <div class="flex gap-2">
            <div class="h-10 w-28 rounded-md skeleton"></div>
            <div class="h-10 w-28 rounded-md skeleton"></div>
          </div>
          <div class="flex gap-1.5">
            <div v-for="n in 10" :key="n" class="h-9 w-9 rounded-md skeleton"></div>
          </div>
          <div class="h-28 w-full rounded-md skeleton"></div>
          <div class="h-10 w-36 rounded-md skeleton"></div>
        </div>
      </div>
    </div>
  </div>
</template>
