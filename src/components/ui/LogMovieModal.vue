<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/40 backdrop-blur-[2px] p-0 sm:p-4"
        @click.self="closeModal"
        @keydown.esc="closeModal"
      >
        <Transition name="dialog" appear>
          <div
            class="w-full sm:max-w-lg max-h-[92vh] flex flex-col rounded-t-xl sm:rounded-lg border border-line bg-surface shadow-xl overflow-hidden"
            role="dialog"
            aria-modal="true"
            aria-labelledby="log-modal-title"
          >
            <!-- Header -->
            <div class="flex items-center justify-between border-b border-line px-5 py-4 shrink-0">
              <h2 id="log-modal-title" class="font-display text-base font-semibold text-ink">
                {{ isEditing ? 'Editar nota de película' : 'Anotar película' }}
              </h2>
              <button
                type="button"
                class="flex h-9 w-9 items-center justify-center rounded-md text-ink-secondary hover:bg-surface-muted hover:text-ink transition-colors"
                aria-label="Cerrar"
                @click="closeModal"
              >
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <!-- Body -->
            <form class="flex-1 overflow-y-auto clean-scroll px-5 py-5 space-y-5" @submit.prevent="handleSubmit">
              <!-- Not logged in notice -->
              <div v-if="!isAuthenticated" class="rounded-md border border-line bg-canvas p-4 text-sm text-ink-secondary">
                Necesitás iniciar sesión para guardar películas, puntajes y comentarios en tu cuenta.
                <button
                  type="button"
                  class="ml-1 font-medium text-accent underline underline-offset-2"
                  @click="goToLogin"
                >
                  Iniciar sesión
                </button>
              </div>

              <!-- Search catalog when adding a new movie -->
              <div v-if="!isEditing" class="space-y-2">
                <label for="movie-search-input" class="block text-xs font-medium text-ink-secondary">
                  Buscar película en la API (opcional)
                </label>
                <div class="relative">
                  <input
                    id="movie-search-input"
                    v-model="searchQuery"
                    type="search"
                    placeholder="Ej: Oppenheimer, El secreto de sus ojos..."
                    class="w-full rounded-md border border-line bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:bg-surface focus:outline-none transition-colors"
                    @input="onSearchInput"
                  />
                </div>

                <!-- Search skeleton -->
                <div v-if="searchLoading" class="space-y-2 pt-1">
                  <div v-for="n in 2" :key="n" class="flex items-center gap-3 p-2 rounded-md border border-line">
                    <div class="h-12 w-8 rounded skeleton shrink-0"></div>
                    <div class="flex-1 space-y-1.5">
                      <div class="h-3.5 w-1/2 rounded skeleton"></div>
                      <div class="h-3 w-1/4 rounded skeleton"></div>
                    </div>
                  </div>
                </div>

                <!-- Search error -->
                <p v-else-if="searchError" class="text-xs text-ink-muted">
                  {{ searchError }} Podés cargar el título manualmente abajo.
                </p>

                <!-- Search results -->
                <ul
                  v-else-if="searchResults.length"
                  class="divide-y divide-line rounded-md border border-line bg-surface max-h-44 overflow-y-auto clean-scroll"
                >
                  <li v-for="item in searchResults" :key="item.id">
                    <button
                      type="button"
                      class="flex w-full items-center gap-3 px-3 py-2 text-left text-sm transition-colors hover:bg-surface-muted"
                      @click="selectCatalogMovie(item)"
                    >
                      <div class="w-8 shrink-0">
                        <MoviePoster :src="item.posterUrl" :title="item.title" :year="item.year" />
                      </div>
                      <div class="min-w-0 flex-1">
                        <p class="font-medium text-ink truncate">{{ item.title }}</p>
                        <p class="text-xs text-ink-muted font-mono tabular-nums">{{ item.year || 'Sin año' }}</p>
                      </div>
                    </button>
                  </li>
                </ul>
              </div>

              <!-- Selected / Manual title -->
              <div class="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div class="sm:col-span-8">
                  <label for="log-title" class="block text-xs font-medium text-ink-secondary mb-1.5">
                    Título
                  </label>
                  <input
                    id="log-title"
                    v-model="form.title"
                    type="text"
                    required
                    :disabled="isEditing"
                    placeholder="Nombre de la película"
                    class="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none disabled:bg-surface-muted disabled:text-ink-secondary transition-colors"
                  />
                </div>
                <div class="sm:col-span-4">
                  <label for="log-year" class="block text-xs font-medium text-ink-secondary mb-1.5">
                    Año
                  </label>
                  <input
                    id="log-year"
                    v-model="form.year"
                    type="number"
                    min="1888"
                    max="2035"
                    :disabled="isEditing"
                    placeholder="2024"
                    class="w-full rounded-md border border-line bg-surface px-3 py-2 font-mono text-sm tabular-nums text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none disabled:bg-surface-muted disabled:text-ink-secondary transition-colors"
                  />
                </div>
              </div>

              <!-- Estado: Vista / Por ver -->
              <div>
                <span class="block text-xs font-medium text-ink-secondary mb-2">Estado</span>
                <div class="grid grid-cols-2 gap-1 rounded-md bg-surface-muted p-1">
                  <button
                    type="button"
                    class="min-h-[38px] rounded text-sm font-medium transition-colors"
                    :class="form.status === 'watched' ? 'bg-surface text-ink shadow-sm' : 'text-ink-secondary hover:text-ink'"
                    @click="form.status = 'watched'"
                  >
                    Vista
                  </button>
                  <button
                    type="button"
                    class="min-h-[38px] rounded text-sm font-medium transition-colors"
                    :class="form.status === 'watchlist' ? 'bg-surface text-ink shadow-sm' : 'text-ink-secondary hover:text-ink'"
                    @click="form.status = 'watchlist'"
                  >
                    Por ver
                  </button>
                </div>
              </div>

              <!-- Puntaje (solo si está marcada como Vista) -->
              <div v-if="form.status === 'watched'" class="space-y-2">
                <div class="flex items-baseline justify-between">
                  <span class="text-xs font-medium text-ink-secondary">Puntaje</span>
                  <span class="font-mono text-sm font-semibold tabular-nums text-ink">
                    {{ form.rating ? `${form.rating} / 10` : 'Sin puntaje' }}
                    <span v-if="ratingLabel" class="font-sans text-xs font-normal text-ink-muted ml-1">· {{ ratingLabel }}</span>
                  </span>
                </div>
                <div class="grid grid-cols-10 gap-1" role="radiogroup" aria-label="Puntaje de 1 a 10">
                  <button
                    v-for="score in 10"
                    :key="score"
                    type="button"
                    class="min-h-[38px] rounded-md border text-xs font-mono font-medium tabular-nums transition-colors"
                    :class="
                      form.rating === score
                        ? 'border-accent bg-accent text-white'
                        : 'border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink'
                    "
                    :aria-checked="form.rating === score"
                    role="radio"
                    @click="form.rating = form.rating === score ? null : score"
                  >
                    {{ score }}
                  </button>
                </div>
              </div>

              <!-- Comentario -->
              <div>
                <label for="log-comment" class="block text-xs font-medium text-ink-secondary mb-1.5">
                  {{ form.status === 'watched' ? 'Comentario o reseña' : 'Nota personal (por qué querés verla)' }}
                </label>
                <textarea
                  id="log-comment"
                  v-model="form.comment"
                  rows="4"
                  maxlength="1000"
                  :placeholder="form.status === 'watched' ? '¿Qué te pareció? Escribí tus impresiones...' : 'Quién te la recomendó, en qué plataforma está...'"
                  class="w-full resize-none rounded-md border border-line bg-surface px-3 py-2.5 text-sm leading-relaxed text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none transition-colors"
                ></textarea>
                <p class="mt-1 text-right font-mono text-[11px] tabular-nums text-ink-muted">
                  {{ form.comment.length }} / 1000
                </p>
              </div>

              <!-- Save error banner -->
              <div
                v-if="saveError"
                class="rounded-md border border-status-err/25 bg-status-err-soft px-3.5 py-2.5 text-xs text-status-err leading-relaxed"
                role="alert"
              >
                {{ saveError }}
              </div>

              <!-- Footer actions -->
              <div class="flex items-center justify-end gap-2.5 pt-2 border-t border-line">
                <button
                  type="button"
                  class="min-h-[40px] rounded-md border border-line bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-surface-muted transition-colors"
                  @click="closeModal"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  :disabled="saving || !isAuthenticated || !form.title.trim()"
                  class="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-md bg-accent px-5 py-2 text-sm font-medium text-white hover:bg-accent-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span v-if="saving" class="h-3.5 w-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin"></span>
                  <span>{{ saving ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Guardar película' }}</span>
                </button>
              </div>
            </form>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useLogModal } from '@/composable/useLogModal'
import { useAuth } from '@/composable/useAuth'
import { useToast } from '@/composable/useToast'
import { libraryApi, moviesApi } from '@/services/api'
import MoviePoster from './MoviePoster.vue'

const router = useRouter()
const { isOpen, editingMovie, defaultStatus, closeModal, notifySaved } = useLogModal()
const { isAuthenticated } = useAuth()
const toast = useToast()

const isEditing = computed(() => Boolean(editingMovie.value?.id))

const form = ref({
  movieId: null,
  title: '',
  year: '',
  status: 'watched',
  rating: null,
  comment: '',
})

const searchQuery = ref('')
const searchResults = ref([])
const searchLoading = ref(false)
const searchError = ref('')
const saving = ref(false)
const saveError = ref('')

let searchTimer = null

const RATING_LABELS = {
  1: 'Muy mala',
  2: 'Mala',
  3: 'Floja',
  4: 'Regular',
  5: 'Pasable',
  6: 'Correcta',
  7: 'Buena',
  8: 'Muy buena',
  9: 'Excelente',
  10: 'Obra maestra',
}

const ratingLabel = computed(() => (form.value.rating ? RATING_LABELS[form.value.rating] || '' : ''))

watch(isOpen, (open) => {
  if (!open) {
    clearTimeout(searchTimer)
    return
  }
  saveError.value = ''
  searchError.value = ''
  searchResults.value = []
  searchQuery.value = ''

  if (editingMovie.value) {
    form.value = {
      movieId: editingMovie.value.id,
      title: editingMovie.value.title || '',
      year: editingMovie.value.year || '',
      status: editingMovie.value.status || defaultStatus.value,
      rating: editingMovie.value.rating ?? null,
      comment: editingMovie.value.comment || '',
    }
  } else {
    form.value = {
      movieId: null,
      title: '',
      year: '',
      status: defaultStatus.value,
      rating: null,
      comment: '',
    }
  }
})

function onSearchInput() {
  clearTimeout(searchTimer)
  searchError.value = ''
  const q = searchQuery.value.trim()
  if (q.length < 2) {
    searchResults.value = []
    searchLoading.value = false
    return
  }
  searchLoading.value = true
  searchTimer = setTimeout(async () => {
    try {
      searchResults.value = await moviesApi.search(q)
    } catch {
      searchResults.value = []
      searchError.value = 'No se pudo consultar el buscador de la API.'
    } finally {
      searchLoading.value = false
    }
  }, 350)
}

function selectCatalogMovie(item) {
  form.value.movieId = item.id
  form.value.title = item.title
  form.value.year = item.year || ''
  searchResults.value = []
  searchQuery.value = ''
}

function goToLogin() {
  closeModal()
  router.push('/login')
}

async function handleSubmit() {
  if (!isAuthenticated.value || !form.value.title.trim()) return
  saving.value = true
  saveError.value = ''
  try {
    if (isEditing.value) {
      await libraryApi.updateEntry(form.value.movieId, {
        status: form.value.status,
        rating: form.value.rating,
        comment: form.value.comment,
      })
      toast.show('Nota actualizada')
    } else {
      await libraryApi.saveEntry({
        movieId: form.value.movieId,
        title: form.value.title.trim(),
        year: form.value.year,
        status: form.value.status,
        rating: form.value.rating,
        comment: form.value.comment,
      })
      toast.show(form.value.status === 'watched' ? 'Película anotada como vista' : 'Agregada a Por ver')
    }
    notifySaved()
    closeModal()
  } catch (err) {
    saveError.value = err.message || 'No se pudo guardar en el servidor.'
  } finally {
    saving.value = false
  }
}

onBeforeUnmount(() => clearTimeout(searchTimer))
</script>
