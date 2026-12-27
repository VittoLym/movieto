<template>
  <!-- LIST ROW MODE -->
  <article
    v-if="mode === 'list'"
    class="group flex items-start gap-4 py-4 border-b border-line transition-colors hover:bg-surface-muted/50 -mx-2 px-2 rounded-md cursor-pointer"
    @click="$emit('open', movie)"
  >
    <div class="w-12 sm:w-14 shrink-0">
      <MoviePoster :src="movie.posterUrl" :title="movie.title" :year="movie.year" />
    </div>

    <div class="min-w-0 flex-1">
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <h3 class="font-display text-sm sm:text-base font-semibold text-ink truncate group-hover:text-accent transition-colors">
            {{ movie.title }}
          </h3>
          <p class="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-ink-secondary">
            <span v-if="movie.year" class="font-mono tabular-nums">{{ movie.year }}</span>
            <span v-if="movie.year && movie.genres?.length" aria-hidden="true">·</span>
            <span v-if="movie.genres?.length" class="truncate max-w-[180px]">{{ movie.genres.slice(0, 2).join(', ') }}</span>
            <span v-if="(movie.year || movie.genres?.length) && showStatus" aria-hidden="true">·</span>
            <span v-if="showStatus" :class="movie.status === 'watched' ? 'text-status-ok font-medium' : 'text-ink-muted'">
              {{ movie.status === 'watched' ? 'Vista' : 'Por ver' }}
            </span>
          </p>
        </div>

        <div class="flex items-center gap-3 shrink-0">
          <span
            v-if="displayScore !== null"
            class="font-mono text-sm font-semibold tabular-nums text-ink"
            :title="movie.rating ? 'Tu puntaje' : 'Puntaje promedio'"
          >
            {{ displayScore }}<span class="text-ink-muted font-normal">/10</span>
          </span>
          <button
            v-if="editable"
            type="button"
            class="hidden sm:inline-flex min-h-[32px] items-center rounded-md border border-line bg-surface px-2.5 text-xs font-medium text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
            @click.stop="$emit('edit', movie)"
          >
            Editar nota
          </button>
        </div>
      </div>

      <p v-if="movie.comment" class="mt-2 text-sm text-ink-secondary line-clamp-2 max-w-2xl leading-relaxed">
        “{{ movie.comment }}”
      </p>
      <p v-else-if="movie.overview && !editable" class="mt-1.5 text-xs text-ink-muted line-clamp-1 max-w-2xl">
        {{ movie.overview }}
      </p>
    </div>
  </article>

  <!-- GRID CARD MODE -->
  <article
    v-else
    class="group flex flex-col cursor-pointer"
    @click="$emit('open', movie)"
  >
    <div class="mb-3 transition-transform duration-200 ease-settle group-hover:-translate-y-0.5">
      <MoviePoster :src="movie.posterUrl" :title="movie.title" :year="movie.year" />
    </div>

    <div class="flex items-start justify-between gap-2">
      <h3 class="font-display text-sm font-semibold text-ink leading-snug line-clamp-2 group-hover:text-accent transition-colors">
        {{ movie.title }}
      </h3>
      <span
        v-if="displayScore !== null"
        class="font-mono text-xs font-semibold tabular-nums text-ink shrink-0 pt-0.5"
        :title="movie.rating ? 'Tu puntaje' : 'Puntaje promedio'"
      >
        {{ displayScore }}
      </span>
    </div>

    <p class="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-ink-secondary">
      <span v-if="movie.year" class="font-mono tabular-nums">{{ movie.year }}</span>
      <span v-if="movie.year && showStatus" aria-hidden="true">·</span>
      <span v-if="showStatus" :class="movie.status === 'watched' ? 'text-status-ok font-medium' : 'text-ink-muted'">
        {{ movie.status === 'watched' ? 'Vista' : 'Por ver' }}
      </span>
      <template v-if="!showStatus && movie.genres?.length">
        <span v-if="movie.year" aria-hidden="true">·</span>
        <span class="truncate">{{ movie.genres[0] }}</span>
      </template>
    </p>

    <p v-if="movie.comment" class="mt-1.5 text-xs text-ink-muted line-clamp-2 leading-relaxed">
      “{{ movie.comment }}”
    </p>

    <div v-if="editable" class="mt-2 pt-2 border-t border-line flex items-center justify-between">
      <button
        type="button"
        class="text-xs font-medium text-ink-secondary hover:text-accent transition-colors"
        @click.stop="$emit('edit', movie)"
      >
        {{ movie.comment || movie.rating ? 'Editar nota' : 'Puntuar o comentar' }}
      </button>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue'
import MoviePoster from './MoviePoster.vue'

const props = defineProps({
  movie: {
    type: Object,
    required: true,
  },
  mode: {
    type: String,
    default: 'grid', // 'grid' | 'list'
  },
  showStatus: {
    type: Boolean,
    default: true,
  },
  editable: {
    type: Boolean,
    default: false,
  },
})

defineEmits(['open', 'edit'])

const displayScore = computed(() => {
  if (props.movie.rating !== null && props.movie.rating !== undefined) {
    return Number(props.movie.rating).toFixed(props.movie.rating % 1 === 0 ? 0 : 1)
  }
  if (props.movie.avgRating !== null && props.movie.avgRating !== undefined) {
    return Number(props.movie.avgRating).toFixed(1)
  }
  return null
})
</script>
