<template>
  <div class="min-h-screen flex flex-col bg-canvas text-ink">
    <AppHeader />

    <main class="flex-1 pb-20 md:pb-12">
      <router-view />
    </main>

    <footer class="hidden md:block border-t border-line bg-surface">
      <div class="mx-auto flex max-w-6xl items-center justify-between px-8 py-5 text-xs text-ink-muted">
        <span>MoVi(e)tto · Diario personal de películas</span>
        <span>Vistas, pendientes, puntajes y comentarios</span>
      </div>
    </footer>

    <MobileBottomNav />
    <LogMovieModal />
    <ToastStack />
  </div>
</template>

<script setup>
import AppHeader from './components/layout/AppHeader.vue'
import MobileBottomNav from './components/layout/MobileBottomNav.vue'
import LogMovieModal from './components/ui/LogMovieModal.vue'
import ToastStack from './components/ui/ToastStack.vue'
</script>