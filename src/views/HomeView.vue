<template>
  <div class="bg-surface overflow-x-hidden pb-24 md:pb-0 text-on-surface selection:bg-primary selection:text-white">
    <main class="mt-0">
      <!-- Hero Section -->
      <div v-if="heroLoading" class="h-[400px] flex items-center justify-center text-on-surface-variant">
        Buscando algo destacado...
      </div>
      <div v-else-if="heroError" class="h-[200px] flex items-center justify-center text-error text-sm">
        No pudimos cargar el destacado. <button class="underline ml-2" @click="fetchHero">Reintentar</button>
      </div>
      <HeroSection v-else-if="heroData" :hero-data="heroData" @click="handleMovieClick(heroData)" />

      <!-- Dynamic Content Sections -->
      <div class="px-margin-mobile md:px-16 space-y-12 -mt-8 md:mt-8 relative z-10">
        <!-- Tendencias Section -->
        <section>
          <div class="flex justify-between items-end mb-6">
            <h3 class="font-display text-headline-md text-on-surface">Tendencias</h3>
            <a class="text-primary font-label-md hover:underline transition-colors md:font-label-sm md:uppercase md:tracking-wider" href="#">
              Ver todo
            </a>
          </div>

          <div v-if="trendingLoading" class="text-on-surface-variant text-sm">Cargando tendencias...</div>
          <div v-else-if="trendingError" class="text-error text-sm">
            No pudimos cargar tendencias. <button class="underline ml-2" @click="fetchTrending">Reintentar</button>
          </div>
          <div v-else-if="trendingMovies.length === 0" class="text-on-surface-variant text-sm">
            Todavía no hay suficientes reviews para armar un ranking de tendencias.
          </div>
          <template v-else>
            <!-- Mobile: Scroll horizontal -->
            <div class="flex overflow-x-auto gap-gutter pb-4 scroll-smooth md:hidden" id="trending-container">
              <MobileMovieCard
                v-for="(movie, index) in trendingMovies"
                :key="movie.id"
                :movie="movie"
                :delay="0.1 + (index * 0.1)"
                @click="handleMovieClick(movie)"
              />
            </div>

            <!-- Desktop: Grid -->
            <div class="hidden md:grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-gutter">
              <DesktopMovieCard
                v-for="(movie, index) in trendingMovies"
                :key="movie.id"
                :movie="movie"
                :delay="0.5 + (index * 0.05)"
                @click="handleMovieClick(movie)"
              />
            </div>
          </template>
        </section>

        <!-- Géneros Populares Section -->
        <section class="reveal-on-scroll" id="genres-section">
          <div class="flex justify-between items-end mb-6">
            <h3 class="font-display text-headline-md text-on-surface">Géneros populares</h3>
          </div>

          <div v-if="genresLoading" class="text-on-surface-variant text-sm">Cargando géneros...</div>
          <div v-else-if="genresError" class="text-error text-sm">
            No pudimos cargar géneros. <button class="underline ml-2" @click="fetchGenres">Reintentar</button>
          </div>
          <template v-else>
            <!-- Mobile: Bento Grid -->
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 md:hidden">
              <div
                v-for="(genre, index) in popularGenres"
                :key="genre.name"
                class="animate-stagger-item h-32 rounded-2xl relative overflow-hidden group cursor-pointer transition-all hover:brightness-110 active:scale-95"
                :class="genreStyle(index).bgClass"
                :style="{ animationDelay: `${0.1 + (index * 0.1)}s` }"
                @click="handleGenreClick(genre)"
              >
                <div v-if="genreStyle(index).hasGradient" class="absolute inset-0 bg-gradient-to-br from-primary/30 to-transparent"></div>
                <div class="absolute inset-0 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span class="font-display text-xl font-bold tracking-widest uppercase" :class="genreStyle(index).textClass">
                    {{ genre.name }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Desktop: Genre Cards con imágenes reales -->
            <div class="hidden md:grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
              <DesktopGenreCard
                v-for="(genre, index) in popularGenres"
                :key="genre.name"
                :genre="{ name: genre.name, subtitle: genreSubtitle(index), image: genre.image }"
                :delay="0.9 + (index * 0.1)"
                @click="handleGenreClick(genre)"
              />
            </div>
          </template>
        </section>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import MobileMovieCard from '../components/mobile/MobileMovieCard.vue'
import DesktopMovieCard from '../components/desktop/DesktopMovieCard.vue'
import DesktopGenreCard from '../components/desktop/DesktopGenreCard.vue'
import HeroSection from '../components/shared/HeroSection.vue'
import { getCached, setCached } from '../utils/homeCache'
import { getToken } from '../services/api'

const HERO_TTL_MS = 5 * 60 * 1000
const router = useRouter()
const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api'

function formatDuration(minutes) {
  if (!minutes) return ''
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${h}h ${m}m`
}

async function apiGet(path) {
  const token = getToken()
  const res = await fetch(`${API_BASE}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || `Error ${res.status}`)
  }
  return res.json()
}

// ---------- Hero (destacado) ----------
const heroData = ref(null)
const heroLoading = ref(true)
const heroError = ref(null)

function heroCacheKey() {
  return `hero:${getToken() || 'anon'}`
}

function mapHero(raw) {
  return {
    id: raw.id,
    badge: raw.personalized ? 'Para vos' : 'Destacado',
    title: raw.title,
    genre: raw.genres?.length ? raw.genres.join(' / ') : 'Sin categorizar',
    year: raw.release_year ? String(raw.release_year) : 'N/D',
    description: raw.overview || 'Sin sinopsis disponible.',
    image: raw.backdrop_url || raw.poster_url || '',
  }
}

async function fetchHero({ force = false } = {}) {
  const key = heroCacheKey()

  if (!force) {
    const cached = getCached(key)
    if (cached) {
      heroData.value = cached
      heroLoading.value = false
      heroError.value = null
      return
    }
  }
  heroLoading.value = true
  heroError.value = null
  try {
    const raw = await apiGet('/movies/random')
    const mapped = mapHero(raw)
    heroData.value = mapped
    setCached(key, mapped, HERO_TTL_MS)
  } catch (err) {
    heroError.value = err.message
  } finally {
    heroLoading.value = false
  }
}

// ---------- Tendencias ----------
const trendingMovies = ref([])
const trendingLoading = ref(true)
const trendingError = ref(null)

function mapMovieCard(raw) {
  return {
    id: raw.id,
    title: raw.title,
    genre: raw.genres?.length ? raw.genres.join(' / ') : 'Sin categorizar',
    rating: raw.reviewCount > 0 ? raw.avgRating.toFixed(1) : 'Nuevo',
    duration: formatDuration(raw.duration_min),
    image: raw.backdrop_url || raw.poster_url || '',
  }
}

async function fetchTrending() {
  trendingLoading.value = true
  trendingError.value = null
  try {
    const raw = await apiGet('/movies/trending?limit=5')
    trendingMovies.value = raw.map(mapMovieCard)
  } catch (err) {
    trendingError.value = err.message
  } finally {
    trendingLoading.value = false
  }
}

// ---------- Géneros populares ----------
const popularGenres = ref([])
const genresLoading = ref(true)
const genresError = ref(null)

// Estilo puramente decorativo (no viene de la API): rotamos una paleta fija
// contra el índice, así cada género real que traiga el backend cae en un
// color consistente sin tener que guardar "color de género" en la DB.
const MOBILE_PALETTE = [
  { bgClass: 'bg-surface-container border border-outline/5', textClass: 'text-on-surface', hasGradient: false },
  { bgClass: 'bg-primary-container border-primary/20 border', textClass: 'text-on-primary-container drop-shadow-sm', hasGradient: true },
  { bgClass: 'bg-tertiary-container', textClass: 'text-on-tertiary-container', hasGradient: false },
  { bgClass: 'bg-secondary-container', textClass: 'text-on-secondary-container', hasGradient: false },
]
function genreStyle(index) {
  return MOBILE_PALETTE[index % MOBILE_PALETTE.length]
}

const SUBTITLES = ['Explora', 'Descubre', 'Sentí', 'Puro']
function genreSubtitle(index) {
  return SUBTITLES[index % SUBTITLES.length]
}

async function fetchGenres() {
  genresLoading.value = true
  genresError.value = null
  try {
    popularGenres.value = await apiGet('/movies/popular?limit=4')
  } catch (err) {
    genresError.value = err.message
  } finally {
    genresLoading.value = false
  }
}

// ---------- Handlers ----------
const handleMovieClick = (movie) => {
  if (!movie?.id) return
  router.push(`/movie/${movie.id}`)
}

const handleGenreClick = (genre) => {
  router.push({ path: '/discover', query: { genre: genre.name } })
}

onMounted(() => {
  fetchHero()
  fetchTrending()
  fetchGenres()

  // Scroll reveal (mobile), igual que antes
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible')
          const items = entry.target.querySelectorAll('.animate-stagger-item')
          items.forEach((item, index) => {
            item.style.animationDelay = `${(index + 1) * 0.1}s`
            item.style.opacity = '1'
          })
        }
      })
    },
    { threshold: 0.1 }
  )
  document.querySelectorAll('.reveal-on-scroll').forEach((section) => revealObserver.observe(section))
})
</script>