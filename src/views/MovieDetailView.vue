<template>
  <div class="mx-auto max-w-6xl px-4 md:px-8 pt-8 md:pt-10 pb-12">
    <!-- Loading skeleton -->
    <MovieDetailSkeleton v-if="loading" />

    <!-- Error / Not Found / Offline state -->
    <div v-else-if="error" class="max-w-xl mx-auto py-8">
      <ApiStatePanel
        :variant="error.kind === 'not_found' ? 'not-found' : error.kind === 'network' ? 'offline' : error.kind === 'timeout' ? 'timeout' : 'error'"
        :title="errorTitle"
        :description="error.message"
        primary-label="Reintentar"
        secondary-label="Volver a mi lista"
        @primary="fetchAll"
        @secondary="router.push('/')"
      />
    </div>

    <!-- Populated movie detail -->
    <div v-else-if="movie" class="space-y-12">
      <!-- Back link -->
      <router-link
        to="/"
        class="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink transition-colors"
      >
        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        Volver a mi lista
      </router-link>

      <!-- Main two-column split -->
      <div class="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
        <!-- Poster -->
        <div class="md:col-span-4 lg:col-span-3">
          <div class="w-44 sm:w-52 md:w-full">
            <MoviePoster :src="movie.posterUrl" :title="movie.title" :year="movie.year" />
          </div>
        </div>

        <!-- Info + Personal Note Form -->
        <div class="md:col-span-8 lg:col-span-9 space-y-8">
          <div class="space-y-3">
            <h1 class="font-display text-2xl sm:text-4xl font-bold tracking-tight text-ink">
              {{ movie.title }}
            </h1>

            <!-- Unboxed inline metadata -->
            <p class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-secondary">
              <span v-if="movie.year" class="font-mono tabular-nums">{{ movie.year }}</span>
              <span v-if="movie.year && movie.duration" aria-hidden="true">·</span>
              <span v-if="movie.duration" class="font-mono tabular-nums">{{ movie.duration }}</span>
              <span v-if="(movie.year || movie.duration) && movie.genres?.length" aria-hidden="true">·</span>
              <span v-if="movie.genres?.length">{{ movie.genres.join(', ') }}</span>
              <span v-if="movie.avgRating" aria-hidden="true">·</span>
              <span v-if="movie.avgRating" class="font-mono tabular-nums text-ink font-medium">
                {{ movie.avgRating.toFixed(1) }}/10 promedio
              </span>
            </p>

            <p v-if="movie.director" class="text-sm text-ink-secondary">
              Dirección: <span class="text-ink font-medium">{{ movie.director }}</span>
            </p>

            <p class="pt-1 text-base leading-relaxed text-ink-secondary max-w-2xl">
              {{ movie.overview || 'Sin sinopsis cargada para esta película.' }}
            </p>
          </div>

          <!-- Personal Note Editor (Core Feature: Vista/Por ver + Puntaje + Comentario) -->
          <section class="border-t border-line pt-7 max-w-2xl space-y-5">
            <div class="flex items-baseline justify-between gap-4">
              <h2 class="font-display text-lg font-semibold text-ink">Tu nota personal</h2>
              <span v-if="inUserList" class="text-xs font-medium text-status-ok">
                Guardada en tu lista
              </span>
            </div>

            <div
              v-if="!isAuthenticated"
              class="rounded-md border border-line bg-surface p-5 text-sm text-ink-secondary flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <p>Iniciá sesión para marcarla como vista o por ver, darle un puntaje y escribir tu comentario.</p>
              <router-link
                to="/login"
                class="inline-flex min-h-[40px] items-center justify-center rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover transition-colors whitespace-nowrap shrink-0"
              >
                Iniciar sesión
              </router-link>
            </div>

            <form v-else class="space-y-5" @submit.prevent="saveNote">
              <!-- Estado -->
              <div class="grid grid-cols-2 gap-1 rounded-md bg-surface-muted p-1 max-w-xs">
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

              <!-- Puntaje 1–10 -->
              <div v-if="form.status === 'watched'" class="space-y-2">
                <div class="flex items-baseline justify-between">
                  <span class="text-xs font-medium text-ink-secondary">Puntaje</span>
                  <span class="font-mono text-sm font-semibold tabular-nums text-ink">
                    {{ form.rating ? `${form.rating} / 10` : 'Sin puntaje' }}
                  </span>
                </div>
                <div class="grid grid-cols-10 gap-1" role="radiogroup" aria-label="Puntaje de 1 a 10">
                  <button
                    v-for="score in 10"
                    :key="score"
                    type="button"
                    role="radio"
                    :aria-checked="form.rating === score"
                    class="min-h-[40px] rounded-md border font-mono text-sm font-medium tabular-nums transition-colors"
                    :class="
                      form.rating === score
                        ? 'border-accent bg-accent text-white'
                        : 'border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink'
                    "
                    @click="form.rating = form.rating === score ? null : score"
                  >
                    {{ score }}
                  </button>
                </div>
              </div>

              <!-- Comentario -->
              <div>
                <label for="detail-comment" class="block text-xs font-medium text-ink-secondary mb-1.5">
                  {{ form.status === 'watched' ? 'Tu comentario' : 'Nota personal' }}
                </label>
                <textarea
                  id="detail-comment"
                  v-model="form.comment"
                  rows="4"
                  maxlength="1000"
                  :placeholder="form.status === 'watched' ? '¿Qué te pareció la película?' : '¿Por qué querés verla?'"
                  class="w-full resize-none rounded-md border border-line bg-surface px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none transition-colors"
                ></textarea>
              </div>

              <!-- Save error -->
              <div
                v-if="saveError"
                class="rounded-md border border-status-err/25 bg-status-err-soft px-3.5 py-2.5 text-xs text-status-err"
                role="alert"
              >
                {{ saveError }}
              </div>

              <!-- Actions -->
              <div class="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  :disabled="saving"
                  class="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-md bg-accent px-5 py-2 text-sm font-medium text-white hover:bg-accent-hover transition-colors disabled:opacity-50"
                >
                  <span v-if="saving" class="h-3.5 w-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin"></span>
                  <span>{{ saving ? 'Guardando...' : inUserList ? 'Actualizar nota' : 'Guardar en mi lista' }}</span>
                </button>

                <template v-if="inUserList">
                  <button
                    v-if="!confirmRemove"
                    type="button"
                    class="min-h-[40px] rounded-md border border-line bg-surface px-4 py-2 text-sm font-medium text-ink-secondary hover:text-status-err hover:border-status-err/40 transition-colors"
                    @click="confirmRemove = true"
                  >
                    Quitar
                  </button>
                  <div v-else class="flex items-center gap-2">
                    <button
                      type="button"
                      :disabled="removing"
                      class="min-h-[40px] rounded-md bg-status-err px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
                      @click="removeNote"
                    >
                      {{ removing ? 'Quitando...' : 'Confirmar' }}
                    </button>
                    <button
                      type="button"
                      class="min-h-[40px] rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink-secondary hover:text-ink"
                      @click="confirmRemove = false"
                    >
                      Cancelar
                    </button>
                  </div>
                </template>
              </div>
            </form>
          </section>
        </div>
      </div>

      <!-- Community Comments / Reviews -->
      <section class="border-t border-line pt-10 max-w-3xl space-y-5">
        <div class="flex items-baseline justify-between gap-4">
          <h2 class="font-display text-lg font-semibold text-ink">
            Comentarios
            <span v-if="!reviewsLoading && !reviewsError && reviews.length" class="ml-1 font-mono text-sm font-normal tabular-nums text-ink-muted">
              ({{ reviews.length }})
            </span>
          </h2>
        </div>

        <!-- Reviews Skeleton -->
        <div v-if="reviewsLoading" class="divide-y divide-line border-t border-line" aria-busy="true">
          <div v-for="n in 3" :key="n" class="py-5 space-y-2.5">
            <div class="flex items-center justify-between">
              <div class="h-3.5 w-32 rounded skeleton"></div>
              <div class="h-3.5 w-12 rounded skeleton"></div>
            </div>
            <div class="h-3.5 w-full rounded skeleton"></div>
            <div class="h-3.5 w-3/4 rounded skeleton"></div>
          </div>
        </div>

        <!-- Reviews Error -->
        <ApiStatePanel
          v-else-if="reviewsError"
          compact
          :variant="reviewsError.kind === 'network' ? 'offline' : 'error'"
          title="No se pudieron cargar los comentarios"
          :description="reviewsError.message"
          primary-label="Reintentar"
          @primary="fetchReviews"
        />

        <!-- Empty reviews -->
        <p v-else-if="reviews.length === 0" class="text-sm text-ink-muted py-4 border-t border-line">
          Todavía no hay comentarios para esta película.
        </p>

        <!-- Populated reviews -->
        <div v-else class="divide-y divide-line border-t border-line">
          <article v-for="rev in reviews" :key="rev.id" class="py-5 space-y-1.5">
            <div class="flex items-center justify-between gap-4">
              <div class="flex items-center gap-2 text-sm">
                <span class="font-medium text-ink">{{ rev.author }}</span>
                <span v-if="rev.createdAt" aria-hidden="true" class="text-line-strong">·</span>
                <span v-if="rev.createdAt" class="text-xs text-ink-muted font-mono tabular-nums">
                  {{ formatDate(rev.createdAt) }}
                </span>
              </div>
              <span v-if="rev.rating !== null" class="font-mono text-sm font-semibold tabular-nums text-ink">
                {{ rev.rating }}<span class="text-ink-muted font-normal">/10</span>
              </span>
            </div>
            <p v-if="rev.comment" class="text-sm leading-relaxed text-ink-secondary">
              {{ rev.comment }}
            </p>
          </article>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuth } from '@/composable/useAuth'
import { useToast } from '@/composable/useToast'
import { libraryApi, moviesApi } from '@/services/api'
import MoviePoster from '@/components/ui/MoviePoster.vue'
import MovieDetailSkeleton from '@/components/ui/MovieDetailSkeleton.vue'
import ApiStatePanel from '@/components/ui/ApiStatePanel.vue'

const route = useRoute()
const router = useRouter()
const { isAuthenticated } = useAuth()
const toast = useToast()

const movie = ref(null)
const loading = ref(true)
const error = ref(null)

const reviews = ref([])
const reviewsLoading = ref(true)
const reviewsError = ref(null)

const inUserList = ref(false)
const form = ref({
  status: 'watched',
  rating: null,
  comment: '',
})
const saving = ref(false)
const saveError = ref('')
const confirmRemove = ref(false)
const removing = ref(false)

const errorTitle = computed(() => {
  if (!error.value) return ''
  switch (error.value.kind) {
    case 'not_found':
      return 'No encontramos esta película'
    case 'timeout':
      return 'El servidor tardó demasiado en responder'
    case 'network':
      return 'No se pudo cargar la ficha'
    default:
      return 'Error al comunicarse con la API'
  }
})

function formatDate(value) {
  try {
    return new Intl.DateTimeFormat('es-AR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value))
  } catch {
    return ''
  }
}

async function fetchMovie() {
  loading.value = true
  error.value = null
  try {
    const data = await moviesApi.getById(route.params.id)
    movie.value = data
    if (data?.rating !== null || data?.comment || data?.status === 'watched') {
      inUserList.value = Boolean(data?.entryId && data?.entryId !== data?.id) || data?.rating !== null || Boolean(data?.comment)
      form.value = {
        status: data.status || 'watched',
        rating: data.rating ?? null,
        comment: data.comment || '',
      }
    }
  } catch (err) {
    error.value = err
  } finally {
    loading.value = false
  }
}

async function fetchUserStatus() {
  if (!isAuthenticated.value) return
  try {
    const list = await libraryApi.getWatchlist()
    const match = list.find((item) => String(item.id) === String(route.params.id))
    if (match) {
      inUserList.value = true
      form.value = {
        status: match.status || 'watched',
        rating: match.rating ?? null,
        comment: match.comment || '',
      }
    }
  } catch {
    // Non-blocking: movie detail stays visible even if watchlist sync fails
  }
}

async function fetchReviews() {
  reviewsLoading.value = true
  reviewsError.value = null
  try {
    reviews.value = await moviesApi.getReviews(route.params.id)
  } catch (err) {
    reviewsError.value = err
  } finally {
    reviewsLoading.value = false
  }
}

async function fetchAll() {
  await Promise.all([fetchMovie(), fetchUserStatus(), fetchReviews()])
}

async function saveNote() {
  if (!movie.value || !isAuthenticated.value) return
  saving.value = true
  saveError.value = ''
  try {
    if (inUserList.value) {
      await libraryApi.updateEntry(movie.value.id, {
        status: form.value.status,
        rating: form.value.rating,
        comment: form.value.comment,
      })
    } else {
      await libraryApi.saveEntry({
        movieId: movie.value.id,
        status: form.value.status,
        rating: form.value.rating,
        comment: form.value.comment,
      })
      inUserList.value = true
    }
    toast.show(form.value.status === 'watched' ? 'Nota guardada como vista' : 'Guardada en Por ver')
    fetchReviews()
  } catch (err) {
    saveError.value = err.message || 'No se pudo guardar tu nota.'
  } finally {
    saving.value = false
  }
}

async function removeNote() {
  if (!movie.value) return
  removing.value = true
  saveError.value = ''
  try {
    await libraryApi.removeEntry(movie.value.id)
    inUserList.value = false
    confirmRemove.value = false
    form.value = { status: 'watchlist', rating: null, comment: '' }
    toast.show('Película quitada de tu lista')
  } catch (err) {
    saveError.value = err.message || 'No se pudo quitar de tu lista.'
  } finally {
    removing.value = false
  }
}

watch(
  () => route.params.id,
  () => {
    inUserList.value = false
    confirmRemove.value = false
    form.value = { status: 'watched', rating: null, comment: '' }
    fetchAll()
  }
)

onMounted(fetchAll)
</script>