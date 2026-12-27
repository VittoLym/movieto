<template>
  <div class="mx-auto max-w-2xl px-4 md:px-8 pt-8 md:pt-12 pb-12 space-y-8">
    <div class="flex items-end justify-between gap-4 border-b border-line pb-5">
      <div>
        <h1 class="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">Cuenta</h1>
        <p class="mt-1 text-sm text-ink-secondary">Administrá tus datos básicos y tu sesión.</p>
      </div>
      <button
        type="button"
        class="inline-flex min-h-[38px] items-center rounded-md border border-line bg-surface px-3.5 py-1.5 text-sm font-medium text-ink-secondary hover:text-ink hover:border-line-strong transition-colors whitespace-nowrap shrink-0"
        @click="handleLogout"
      >
        Cerrar sesión
      </button>
    </div>

    <!-- Loading skeleton -->
    <div v-if="loading" class="space-y-6" aria-busy="true">
      <div class="flex items-center gap-4 pb-6 border-b border-line">
        <div class="h-14 w-14 rounded-full skeleton shrink-0"></div>
        <div class="space-y-2 flex-1">
          <div class="h-4 w-40 rounded skeleton"></div>
          <div class="h-3.5 w-56 rounded skeleton"></div>
        </div>
      </div>
      <div v-for="n in 3" :key="n" class="flex items-center justify-between py-4 border-b border-line">
        <div class="space-y-2">
          <div class="h-3 w-20 rounded skeleton"></div>
          <div class="h-4 w-48 rounded skeleton"></div>
        </div>
        <div class="h-8 w-20 rounded-md skeleton"></div>
      </div>
    </div>

    <!-- Offline / Error state -->
    <ApiStatePanel
      v-else-if="loadError"
      :variant="loadError.kind === 'unauthorized' ? 'auth' : loadError.kind === 'network' ? 'offline' : loadError.kind === 'timeout' ? 'timeout' : 'error'"
      :title="loadError.kind === 'unauthorized' ? 'Tu sesión expiró' : 'No pudimos cargar tu cuenta'"
      :description="loadError.message"
      :primary-label="loadError.kind === 'unauthorized' ? 'Iniciar sesión' : 'Reintentar'"
      @primary="loadError.kind === 'unauthorized' ? handleLogout() : fetchAccount()"
    />

    <!-- Populated account settings -->
    <div v-else class="divide-y divide-line">
      <!-- Profile summary -->
      <div class="flex items-center gap-4 pb-6">
        <div class="h-14 w-14 rounded-full border border-line bg-surface-muted overflow-hidden flex items-center justify-center shrink-0">
          <img
            v-if="avatarSrc && !avatarBroken"
            :src="avatarSrc"
            :alt="account.name || 'Avatar'"
            referrerpolicy="no-referrer"
            class="h-full w-full object-cover"
            @error="avatarBroken = true"
          />
          <span v-else class="font-display text-lg font-bold text-ink-secondary">
            {{ initials }}
          </span>
        </div>
        <div class="min-w-0">
          <p class="font-display text-base font-semibold text-ink truncate">{{ account.name || 'Usuario' }}</p>
          <p class="text-sm text-ink-secondary truncate">{{ account.email }}</p>
        </div>
      </div>

      <!-- Name -->
      <div class="py-5">
        <div v-if="editing !== 'name'" class="flex items-center justify-between gap-4">
          <div>
            <p class="text-xs font-medium text-ink-muted">Nombre</p>
            <p class="mt-0.5 text-sm font-medium text-ink">{{ account.name || 'Sin nombre' }}</p>
          </div>
          <button type="button" class="text-sm font-medium text-accent hover:underline" @click="startEdit('name')">
            Editar
          </button>
        </div>
        <form v-else class="space-y-3" @submit.prevent="submitName">
          <label for="acc-name" class="block text-xs font-medium text-ink-secondary">Nombre</label>
          <input
            id="acc-name"
            v-model="forms.name"
            type="text"
            required
            class="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
          />
          <p v-if="fieldError" class="text-xs text-status-err">{{ fieldError }}</p>
          <div class="flex gap-2">
            <button type="submit" :disabled="saving" class="min-h-[38px] rounded-md bg-accent px-4 py-1.5 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50">
              {{ saving ? 'Guardando...' : 'Guardar' }}
            </button>
            <button type="button" class="min-h-[38px] rounded-md border border-line bg-surface px-4 py-1.5 text-sm text-ink-secondary hover:text-ink" @click="cancelEdit">
              Cancelar
            </button>
          </div>
        </form>
      </div>

      <!-- Email -->
      <div class="py-5">
        <div v-if="editing !== 'email'" class="flex items-center justify-between gap-4">
          <div>
            <p class="text-xs font-medium text-ink-muted">Correo electrónico</p>
            <p class="mt-0.5 text-sm font-medium text-ink">{{ account.email }}</p>
          </div>
          <button type="button" class="text-sm font-medium text-accent hover:underline" @click="startEdit('email')">
            Cambiar
          </button>
        </div>
        <form v-else class="space-y-3" @submit.prevent="submitEmail">
          <input
            v-model="forms.newEmail"
            type="email"
            required
            placeholder="nuevo@email.com"
            class="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
          />
          <input
            v-model="forms.currentPassword"
            type="password"
            required
            placeholder="Contraseña actual para confirmar"
            class="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
          />
          <p v-if="fieldError" class="text-xs text-status-err">{{ fieldError }}</p>
          <div class="flex gap-2">
            <button type="submit" :disabled="saving" class="min-h-[38px] rounded-md bg-accent px-4 py-1.5 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50">
              {{ saving ? 'Guardando...' : 'Guardar' }}
            </button>
            <button type="button" class="min-h-[38px] rounded-md border border-line bg-surface px-4 py-1.5 text-sm text-ink-secondary hover:text-ink" @click="cancelEdit">
              Cancelar
            </button>
          </div>
        </form>
      </div>

      <!-- Password -->
      <div class="py-5">
        <div v-if="editing !== 'password'" class="flex items-center justify-between gap-4">
          <div>
            <p class="text-xs font-medium text-ink-muted">Contraseña</p>
            <p class="mt-0.5 text-sm font-mono text-ink">••••••••</p>
          </div>
          <button type="button" class="text-sm font-medium text-accent hover:underline" @click="startEdit('password')">
            Cambiar
          </button>
        </div>
        <form v-else class="space-y-3" @submit.prevent="submitPassword">
          <input
            v-model="forms.currentPassword"
            type="password"
            required
            placeholder="Contraseña actual"
            class="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
          />
          <input
            v-model="forms.newPassword"
            type="password"
            required
            minlength="8"
            placeholder="Nueva contraseña (mínimo 8 caracteres)"
            class="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
          />
          <input
            v-model="forms.confirmPassword"
            type="password"
            required
            placeholder="Repetí la nueva contraseña"
            class="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
          />
          <p v-if="fieldError" class="text-xs text-status-err">{{ fieldError }}</p>
          <div class="flex gap-2">
            <button type="submit" :disabled="saving" class="min-h-[38px] rounded-md bg-accent px-4 py-1.5 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50">
              {{ saving ? 'Guardando...' : 'Guardar' }}
            </button>
            <button type="button" class="min-h-[38px] rounded-md border border-line bg-surface px-4 py-1.5 text-sm text-ink-secondary hover:text-ink" @click="cancelEdit">
              Cancelar
            </button>
          </div>
        </form>
      </div>

      <!-- Delete account -->
      <div class="py-6">
        <div v-if="editing !== 'delete'" class="flex items-center justify-between gap-4">
          <div>
            <p class="text-sm font-medium text-ink">Eliminar cuenta</p>
            <p class="text-xs text-ink-muted">Se borrarán tus películas, puntajes y comentarios.</p>
          </div>
          <button
            type="button"
            class="text-sm font-medium text-status-err hover:underline whitespace-nowrap shrink-0"
            @click="startEdit('delete')"
          >
            Eliminar
          </button>
        </div>
        <form v-else class="space-y-3 rounded-md border border-status-err/30 bg-status-err-soft p-4" @submit.prevent="submitDelete">
          <p class="text-sm text-status-err font-medium">Esta acción es permanente. Confirmá tu contraseña para continuar.</p>
          <input
            v-model="forms.currentPassword"
            type="password"
            required
            placeholder="Contraseña actual"
            class="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-status-err focus:outline-none"
          />
          <p v-if="fieldError" class="text-xs text-status-err">{{ fieldError }}</p>
          <div class="flex gap-2">
            <button type="submit" :disabled="saving" class="min-h-[38px] rounded-md bg-status-err px-4 py-1.5 text-sm font-medium text-white disabled:opacity-50">
              {{ saving ? 'Eliminando...' : 'Sí, eliminar cuenta' }}
            </button>
            <button type="button" class="min-h-[38px] rounded-md border border-line bg-surface px-4 py-1.5 text-sm text-ink-secondary hover:text-ink" @click="cancelEdit">
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '@/composable/useAuth'
import { useToast } from '@/composable/useToast'
import { userApi, resolveAvatarUrl } from '@/services/api'
import ApiStatePanel from '@/components/ui/ApiStatePanel.vue'

const router = useRouter()
const { logout, updateUser } = useAuth()
const toast = useToast()

const account = ref({ name: '', email: '', avatar_url: '' })
const loading = ref(true)
const loadError = ref(null)
const avatarBroken = ref(false)

const editing = ref(null)
const saving = ref(false)
const fieldError = ref('')

const forms = ref({
  name: '',
  newEmail: '',
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
})

const avatarSrc = computed(() => resolveAvatarUrl(account.value.avatar_url))
const initials = computed(() => {
  const name = account.value.name || account.value.email || 'U'
  return name.slice(0, 2).toUpperCase()
})

function startEdit(field) {
  editing.value = field
  fieldError.value = ''
  forms.value = {
    name: account.value.name || '',
    newEmail: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  }
}

function cancelEdit() {
  editing.value = null
  fieldError.value = ''
}

function handleLogout() {
  logout()
  router.push('/login')
}

async function fetchAccount() {
  loading.value = true
  loadError.value = null
  try {
    const data = await userApi.getCurrent()
    account.value = {
      name: data?.name || '',
      email: data?.email || '',
      avatar_url: data?.avatar_url || '',
    }
    avatarBroken.value = false
    updateUser(account.value)
  } catch (err) {
    loadError.value = err
  } finally {
    loading.value = false
  }
}

async function submitName() {
  saving.value = true
  fieldError.value = ''
  try {
    await userApi.update({ name: forms.value.name.trim() })
    account.value.name = forms.value.name.trim()
    updateUser({ name: account.value.name })
    editing.value = null
    toast.show('Nombre actualizado')
  } catch (err) {
    fieldError.value = err.message
  } finally {
    saving.value = false
  }
}

async function submitEmail() {
  saving.value = true
  fieldError.value = ''
  try {
    await userApi.updateEmail({
      newEmail: forms.value.newEmail.trim(),
      currentPassword: forms.value.currentPassword,
    })
    account.value.email = forms.value.newEmail.trim()
    updateUser({ email: account.value.email })
    editing.value = null
    toast.show('Correo actualizado')
  } catch (err) {
    fieldError.value = err.message
  } finally {
    saving.value = false
  }
}

async function submitPassword() {
  if (forms.value.newPassword !== forms.value.confirmPassword) {
    fieldError.value = 'Las contraseñas no coinciden.'
    return
  }
  saving.value = true
  fieldError.value = ''
  try {
    await userApi.updatePassword({
      currentPassword: forms.value.currentPassword,
      newPassword: forms.value.newPassword,
    })
    editing.value = null
    toast.show('Contraseña actualizada')
  } catch (err) {
    fieldError.value = err.message
  } finally {
    saving.value = false
  }
}

async function submitDelete() {
  saving.value = true
  fieldError.value = ''
  try {
    await userApi.deleteAccount(forms.value.currentPassword)
    toast.show('Cuenta eliminada')
    handleLogout()
  } catch (err) {
    fieldError.value = err.message
  } finally {
    saving.value = false
  }
}

onMounted(fetchAccount)
</script>
