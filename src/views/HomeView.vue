<template>
  <div class="mx-auto max-w-6xl px-4 md:px-8 pt-8 md:pt-12 pb-8 space-y-12">
    <!-- Page Header -->
    <section class="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-line pb-6">
      <div>
        <h1 class="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
          {{ pageHeading }}
        </h1>
        <p class="mt-1.5 text-sm text-ink-secondary max-w-xl">
          Anotá las películas que viste y las que tenés pendientes, con tu puntaje y comentarios.
        </p>
      </div>

      <!-- Quiet tabular summary (only when authenticated & loaded) -->
      <div
        v-if="isAuthenticated && !libraryLoading && !libraryError && entries.length > 0"
        class="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-secondary"
      >
        <span>
          <strong class="font-mono font-semibold tabular-nums text-ink">{{ stats.watched }}</strong>
          vistas
        </span>
        <span aria-hidden="true" class="text-line-strong">·</span>
        <span>
          <strong class="font-mono font-semibold tabular-nums text-ink">{{ stats.watchlist }}</strong>
          por ver
        </span>
        <template v-if="stats.avg !== null">
          <span aria-hidden="true" class="text-line-strong">·</span>
          <span>
            <strong class="font-mono font-semibold tabular-nums text-ink">{{ stats.avg }}</strong>
            promedio
          </span>
        </template>
      </div>
    </section>

    <!-- Main Personal Log Section -->
    <section class="space-y-6">
      <!-- Toolbar: Tabs + Search + Sort + View toggle -->
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <!-- Segmented status filter -->
        <div class="inline-flex w-full sm:w-auto rounded-md bg-surface-muted p-1" role="tablist" aria-label="Filtrar películas">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            type="button"
            role="tab"
            :aria-selected="activeTab === tab.id"
            class="flex-1 sm:flex-initial min-h-[36px] rounded px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap"
            :class="activeTab === tab.id ? 'bg-surface text-ink shadow-sm' : 'text-ink-secondary hover:text-ink'"
            @click="setTab(tab.id)"
          >
            {{ tab.label }}
            <span
              v-if="isAuthenticated && !libraryLoading && !libraryError"
              class="ml-1 font-mono text-xs tabular-nums text-ink-muted"
            >
              {{ tab.count }}
            </span>
          </button>
        </div>

        <!-- Search + Sort + Mode toggle -->
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div class="relative flex-1 sm:w-64">
            <svg
              class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              v-model="searchQuery"
              type="search"
              placeholder="Buscar título o nota..."
              aria-label="Buscar en tu lista"
              class="w-full min-h-[40px] rounded-md border border-line bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none transition-colors"
            />
          </div>

          <div class="flex items-center gap-2">
            <select
              v-model="sortBy"
              aria-label="Ordenar películas"
              class="flex-1 sm:flex-initial min-h-[40px] rounded-md border border-line bg-surface px-3 text-sm text-ink focus:border-accent focus:outline-none cursor-pointer"
            >
              <option value="recent">Más recientes</option>
              <option value="rating">Mayor puntaje</option>
              <option value="year">Año de estreno</option>
              <option value="title">Título (A–Z)</option>
            </select>

            <div class="inline-flex rounded-md border border-line bg-surface p-0.5 shrink-0" role="group" aria-label="Modo de vista">
              <button
                type="button"
                class="flex h-9 w-9 items-center justify-center rounded transition-colors"
                :class="viewMode === 'grid' ? 'bg-surface-muted text-ink' : 'text-ink-muted hover:text-ink'"
                aria-label="Vista en grilla"
                :aria-pressed="viewMode === 'grid'"
                @click="viewMode = 'grid'"
              >
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                  <rect x="14" y="14" width="7" height="7" rx="1" />
                </svg>
              </button>
              <button
                type="button"
                class="flex h-9 w-9 items-center justify-center rounded transition-colors"
                :class="viewMode === 'list' ? 'bg-surface-muted text-ink' : 'text-ink-muted hover:text-ink'"
                aria-label="Vista en lista"
                :aria-pressed="viewMode === 'list'"
                @click="viewMode = 'list'"
              >
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
                  <line x1="8" y1="6" x2="21" y2="6" />
                  <line x1="8" y1="12" x2="21" y2="12" />
                  <line x1="8" y1="18" x2="21" y2="18" />
                  <line x1="3" y1="6" x2="3.01" y2="6" />
                  <line x1="3" y1="12" x2="3.01" y2="12" />
                  <line x1="3" y1="18" x2="3.01" y2="18" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- STATE: Not authenticated -->
      <ApiStatePanel
        v-if="!isAuthenticated"
        variant="auth"
        title="Iniciá sesión para llevar tu diario de películas"
        description="Guardá qué películas ya viste, armá tu lista de pendientes y anotá tus puntajes y comentarios."
        primary-label="Iniciar sesión"
        secondary-label="Crear cuenta"
        accent-primary
        @primary="router.push('/login')"
        @secondary="router.push('/register')"
      />

      <!-- STATE: Loading skeleton -->
      <MovieSkeletonGrid v-else-if="libraryLoading" :mode="viewMode" :count="8" />

      <!-- STATE: API Error / Offline / Timeout -->
      <ApiStatePanel
        v-else-if="libraryError"
        :variant="libraryError.kind === 'unauthorized' ? 'auth' : libraryError.kind === 'network' ? 'offline' : libraryError.kind === 'timeout' ? 'timeout' : 'error'"
        :title="libraryErrorTitle"
        :description="libraryError.message"
        :primary-label="libraryError.kind === 'unauthorized' ? 'Iniciar sesión' : 'Reintentar'"
        :secondary-label="libraryError.kind === 'unauthorized' ? '' : 'Anotar película'"
        @primary="libraryError.kind === 'unauthorized' ? router.push('/login') : fetchLibrary()"
        @secondary="openModal({ status: activeTab === 'watchlist' ? 'watchlist' : 'watched' })"
      />

      <!-- STATE: Empty collection -->
      <ApiStatePanel
        v-else-if="filteredEntries.length === 0"
        variant="empty"
        :title="emptyStateCopy.title"
        :description="emptyStateCopy.description"
        :primary-label="searchQuery.trim() ? 'Limpiar búsqueda' : 'Anotar película'"
        :accent-primary="!searchQuery.trim()"
        @primary="searchQuery.trim() ? (searchQuery = '') : openModal({ status: activeTab === 'watchlist' ? 'watchlist' : 'watched' })"
      />

      <!-- STATE: Populated grid -->
      <div
        v-else-if="viewMode === 'grid'"
        class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-8"
      >
        <MovieCard
          v-for="movie in filteredEntries"
          :key="`${movie.id}-${movie.entryId}`"
          :movie="movie"
          mode="grid"
          :show-status="activeTab === 'all'"
          editable
          @open="goToMovie"
          @edit="editMovie"
        />
      </div>

      <!-- STATE: Populated list -->
      <div v-else class="border-t border-line">
        <MovieCard
          v-for="movie in filteredEntries"
          :key="`${movie.id}-${movie.entryId}`"
          :movie="movie"
          mode="list"
          :show-status="activeTab === 'all'"
          editable
          @open="goToMovie"
          @edit="editMovie"
        />
      </div>
    </section>

    <!-- Secondary Section: Popular from API (independent loading & error states) -->
    <section class="border-t border-line pt-10 space-y-5">
      <div class="flex items-end justify-between gap-4">
        <div>
          <h2 class="font-display text-lg font-semibold text-ink">
            Destacadas de la comunidad
          </h2>
          <p class="mt-0.5 text-sm text-ink-secondary">
            Películas con mejores comentarios recientes en la API.
          </p>
        </div>
        <button
          v-if="trendingError"
          type="button"
          class="text-sm font-medium text-accent hover:underline whitespace-nowrap shrink-0"
          @click="fetchTrending"
        >
          Reintentar
        </button>
      </div>

      <MovieSkeletonGrid v-if="trendingLoading" mode="grid" :count="4" />

      <ApiStatePanel
        v-else-if="trendingError"
        compact
        :variant="trendingError.kind === 'network' ? 'offline' : trendingError.kind === 'timeout' ? 'timeout' : 'error'"
        title="No se pudieron cargar las destacadas"
        :description="trendingError.message"
        primary-label="Reintentar"
        @primary="fetchTrending"
      />

      <ApiStatePanel
        v-else-if="trendingMovies.length === 0"
        compact
        variant="empty"
        title="Sin destacadas por ahora"
        description="Todavía no hay suficientes reseñas registradas para armar este listado."
      />

      <div v-else class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-8">
        <MovieCard
          v-for="movie in trendingMovies"
          :key="`trending-${movie.id}`"
          :movie="movie"
          mode="grid"
          :show-status="false"
          @open="goToMovie"
        />
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuth } from '@/composable/useAuth'
import { useLogModal } from '@/composable/useLogModal'
import { libraryApi, moviesApi } from '@/services/api'
import MovieCard from '@/components/ui/MovieCard.vue'
import MovieSkeletonGrid from '@/components/ui/MovieSkeletonGrid.vue'
import ApiStatePanel from '@/components/ui/ApiStatePanel.vue'

const route = useRoute()
const router = useRouter()
const { isAuthenticated } = useAuth()
const { openModal, savedVersion } = useLogModal()

const activeTab = computed(() => {
  const t = route.query.tab
  return t === 'watched' || t === 'watchlist' ? t : 'all'
})

const searchQuery = ref('')
const sortBy = ref('recent')
const viewMode = ref('grid')

// Personal library state
const entries = ref([])
const libraryLoading = ref(false)
const libraryError = ref(null)

// Trending catalog state (public API endpoint)
const trendingMovies = ref([])
const trendingLoading = ref(true)
const trendingError = ref(null)

const pageHeading = computed(() => {
  if (activeTab.value === 'watched') return 'Películas vistas'
  if (activeTab.value === 'watchlist') return 'Por ver'
  return 'Mi lista de películas'
})

const stats = computed(() => {
  const watchedList = entries.value.filter((m) => m.status === 'watched')
  const watchlistCount = entries.value.filter((m) => m.status === 'watchlist').length
  const rated = watchedList.filter((m) => typeof m.rating === 'number' && !Number.isNaN(m.rating))
  const avg =
    rated.length > 0
      ? (rated.reduce((sum, m) => sum + m.rating, 0) / rated.length).toFixed(1)
      : null
  return {
    watched: watchedList.length,
    watchlist: watchlistCount,
    avg,
  }
})

const tabs = computed(() => [
  { id: 'all', label: 'Todas', count: entries.value.length },
  { id: 'watched', label: 'Vistas', count: stats.value.watched },
  { id: 'watchlist', label: 'Por ver', count: stats.value.watchlist },
])

const filteredEntries = computed(() => {
  let list = [...entries.value]

  if (activeTab.value !== 'all') {
    list = list.filter((m) => m.status === activeTab.value)
  }

  const q = searchQuery.value.trim().toLowerCase()
  if (q) {
    list = list.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        (m.comment && m.comment.toLowerCase().includes(q)) ||
        (m.year && m.year.includes(q))
    )
  }

  switch (sortBy.value) {
    case 'rating':
      list.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1))
      break
    case 'year':
      list.sort((a, b) => Number(b.year || 0) - Number(a.year || 0))
      break
    case 'title':
      list.sort((a, b) => a.title.localeCompare(b.title))
      break
    case 'recent':
    default:
      list.sort((a, b) => {
        const ta = a.updatedAt ? new Date(a.updatedAt).getTime() : 0
        const tb = b.updatedAt ? new Date(b.updatedAt).getTime() : 0
        return tb - ta
      })
      break
  }

  return list
})

const libraryErrorTitle = computed(() => {
  if (!libraryError.value) return ''
  switch (libraryError.value.kind) {
    case 'unauthorized':
      return 'Tu sesión no es válida'
    case 'timeout':
      return 'El servidor tardó demasiado en responder'
    case 'network':
      return 'No pudimos cargar tus películas'
    default:
      return 'Ocurrió un error al comunicarse con la API'
  }
})

const emptyStateCopy = computed(() => {
  if (searchQuery.value.trim()) {
    return {
      title: 'Sin coincidencias',
      description: `No encontramos películas ni comentarios que coincidan con “${searchQuery.value.trim()}”.`,
    }
  }
  if (activeTab.value === 'watched') {
    return {
      title: 'Todavía no marcaste películas como vistas',
      description: 'Cuando termines una película, anotala acá con tu puntaje del 1 al 10 y un comentario.',
    }
  }
  if (activeTab.value === 'watchlist') {
    return {
      title: 'Tu lista de pendientes está vacía',
      description: 'Agregá películas que te recomendaron o que querés ver más adelante.',
    }
  }
  return {
    title: 'Tu diario está vacío',
    description: 'Empezá anotando la última película que viste o una que tengas pendiente.',
  }
})

function setTab(id) {
  if (id === 'all') {
    router.replace({ path: '/', query: {} })
  } else {
    router.replace({ path: '/', query: { tab: id } })
  }
}

function goToMovie(movie) {
  if (!movie?.id) return
  router.push(`/movie/${movie.id}`)
}

function editMovie(movie) {
  openModal({ movie })
}

async function fetchLibrary() {
  if (!isAuthenticated.value) {
    entries.value = []
    libraryLoading.value = false
    libraryError.value = null
    return
  }
  libraryLoading.value = true
  libraryError.value = null
  try {
    entries.value = await libraryApi.getWatchlist()
  } catch (err) {
    libraryError.value = err
  } finally {
    libraryLoading.value = false
  }
}

async function fetchTrending() {
  trendingLoading.value = true
  trendingError.value = null
  try {
    trendingMovies.value = await moviesApi.getTrending(4)
  } catch (err) {
    trendingError.value = err
  } finally {
    trendingLoading.value = false
  }
}

watch(savedVersion, () => {
  fetchLibrary()
})

watch(isAuthenticated, () => {
  fetchLibrary()
})

onMounted(() => {
  fetchLibrary()
  fetchTrending()
})
</script>