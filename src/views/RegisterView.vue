<template>
  <div class="mx-auto max-w-sm px-4 pt-12 md:pt-20 pb-12">
    <div class="mb-8">
      <h1 class="font-display text-2xl font-bold tracking-tight text-ink">Crear cuenta</h1>
      <p class="mt-1.5 text-sm text-ink-secondary">
        Armá tu lista personal de películas vistas y por ver.
      </p>
    </div>

    <form class="space-y-4 rounded-lg border border-line bg-surface p-6" @submit.prevent="handleRegister">
      <div>
        <label for="reg-name" class="block text-xs font-medium text-ink-secondary mb-1.5">Nombre</label>
        <input
          id="reg-name"
          v-model="form.name"
          type="text"
          required
          autocomplete="name"
          placeholder="Tu nombre"
          class="w-full min-h-[42px] rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none transition-colors"
        />
      </div>

      <div>
        <label for="reg-email" class="block text-xs font-medium text-ink-secondary mb-1.5">Correo electrónico</label>
        <input
          id="reg-email"
          v-model="form.email"
          type="email"
          required
          autocomplete="email"
          placeholder="tu@email.com"
          class="w-full min-h-[42px] rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none transition-colors"
        />
      </div>

      <div>
        <label for="reg-password" class="block text-xs font-medium text-ink-secondary mb-1.5">Contraseña</label>
        <div class="relative">
          <input
            id="reg-password"
            v-model="form.password"
            :type="showPassword ? 'text' : 'password'"
            required
            minlength="6"
            autocomplete="new-password"
            placeholder="Mínimo 6 caracteres"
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

        <div v-if="form.password.length > 0" class="mt-2 space-y-1">
          <div class="flex gap-1">
            <div
              v-for="i in 4"
              :key="i"
              class="h-1 flex-1 rounded-full transition-colors"
              :class="i <= strength ? 'bg-accent' : 'bg-surface-muted'"
            ></div>
          </div>
          <p class="text-[11px] text-ink-muted">{{ strengthLabel }}</p>
        </div>
      </div>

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
        <span>{{ loading ? 'Creando cuenta...' : 'Crear cuenta' }}</span>
      </button>
    </form>

    <p class="mt-6 text-center text-sm text-ink-secondary">
      ¿Ya tenés cuenta?
      <router-link to="/login" class="font-medium text-accent hover:underline">
        Iniciar sesión
      </router-link>
    </p>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '@/composable/useAuth'

const router = useRouter()
const { register } = useAuth()

const form = ref({
  name: '',
  email: '',
  password: '',
  rememberMe: true,
})
const loading = ref(false)
const error = ref('')
const showPassword = ref(false)

const strength = computed(() => {
  const pw = form.value.password
  let score = 0
  if (pw.length >= 6) score++
  if (pw.length >= 10) score++
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  return score
})

const strengthLabel = computed(() => {
  if (strength.value <= 1) return 'Seguridad básica'
  if (strength.value === 2) return 'Seguridad media'
  return 'Seguridad alta'
})

async function handleRegister() {
  loading.value = true
  error.value = ''
  const result = await register(form.value)
  loading.value = false
  if (result.success) {
    router.push('/')
  } else {
    error.value = result.error || 'No se pudo crear la cuenta.'
  }
}
</script>