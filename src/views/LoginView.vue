<template>
  <div class="mx-auto max-w-sm px-4 pt-12 md:pt-20 pb-12">
    <div class="mb-8">
      <h1 class="font-display text-2xl font-bold tracking-tight text-ink">Iniciar sesión</h1>
      <p class="mt-1.5 text-sm text-ink-secondary">
        Entrá a tu cuenta para ver tus películas anotadas, puntajes y comentarios.
      </p>
    </div>

    <form class="space-y-4 rounded-lg border border-line bg-surface p-6" @submit.prevent="handleLogin">
      <div>
        <label for="login-email" class="block text-xs font-medium text-ink-secondary mb-1.5">Correo electrónico</label>
        <input
          id="login-email"
          v-model="form.email"
          type="email"
          required
          autocomplete="email"
          placeholder="tu@email.com"
          class="w-full min-h-[42px] rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none transition-colors"
        />
      </div>

      <div>
        <label for="login-password" class="block text-xs font-medium text-ink-secondary mb-1.5">Contraseña</label>
        <div class="relative">
          <input
            id="login-password"
            v-model="form.password"
            :type="showPassword ? 'text' : 'password'"
            required
            autocomplete="current-password"
            placeholder="Tu contraseña"
            class="w-full min-h-[42px] rounded-md border border-line bg-surface px-3 pr-16 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none transition-colors"
          />
          <button
            type="button"
            class="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-medium text-ink-secondary hover:text-ink"
            @click="showPassword = !showPassword"
          >
            {{ showPassword ? 'Ocultar' : 'Ver' }}
          </button>
        </div>
      </div>

      <label class="flex items-center gap-2 text-xs text-ink-secondary cursor-pointer select-none pt-1">
        <input
          v-model="form.rememberMe"
          type="checkbox"
          class="h-4 w-4 rounded border-line text-accent focus:ring-accent"
        />
        Mantener sesión iniciada
      </label>

      <div
        v-if="error"
        class="rounded-md border border-status-err/25 bg-status-err-soft px-3.5 py-2.5 text-xs text-status-err leading-relaxed"
        role="alert"
      >
        {{ error }}
      </div>

      <button
        type="submit"
        :disabled="loading"
        class="w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover transition-colors disabled:opacity-50"
      >
        <span v-if="loading" class="h-3.5 w-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin"></span>
        <span>{{ loading ? 'Ingresando...' : 'Entrar' }}</span>
      </button>
    </form>

    <p class="mt-6 text-center text-sm text-ink-secondary">
      ¿No tenés cuenta?
      <router-link to="/register" class="font-medium text-accent hover:underline">
        Crear cuenta
      </router-link>
    </p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '@/composable/useAuth'

const router = useRouter()
const { login } = useAuth()

const form = ref({
  email: '',
  password: '',
  rememberMe: true,
})
const loading = ref(false)
const error = ref('')
const showPassword = ref(false)

async function handleLogin() {
  loading.value = true
  error.value = ''
  const result = await login(form.value)
  loading.value = false
  if (result.success) {
    router.push('/')
  } else {
    error.value = result.error || 'No se pudo iniciar sesión.'
  }
}
</script>