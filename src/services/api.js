export const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api').replace(/\/$/, '')
export const BACKEND_ORIGIN = API_BASE.replace(/\/api$/, '')
const REQUEST_TIMEOUT_MS = 8000

// ============================================
// ERRORES TIPADOS
// ============================================

export class ApiError extends Error {
  constructor(message, { kind = 'server', status = 0, cause = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.kind = kind // 'network' | 'timeout' | 'unauthorized' | 'not_found' | 'server'
    this.status = status
    this.cause = cause
  }
}

// ============================================
// TOKEN HELPERS
// ============================================

export const getToken = () => {
  return localStorage.getItem('token') || sessionStorage.getItem('token') || null
}

export const setToken = (token, remember = false) => {
  removeToken()
  if (remember) {
    localStorage.setItem('token', token)
  } else {
    sessionStorage.setItem('token', token)
  }
}

export const removeToken = () => {
  localStorage.removeItem('token')
  sessionStorage.removeItem('token')
}

export const getAuthHeaders = () => {
  const token = getToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

// ============================================
// FETCH CENTRALIZADO CON TIMEOUT
// ============================================

async function request(path, options = {}) {
  const { timeout = REQUEST_TIMEOUT_MS, headers = {}, body, ...rest } = options
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeout)

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData
  const finalHeaders = {
    ...(isFormData || body === undefined ? {} : { 'Content-Type': 'application/json' }),
    ...getAuthHeaders(),
    ...headers,
  }

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...rest,
      headers: finalHeaders,
      body: isFormData || body === undefined || typeof body === 'string' ? body : JSON.stringify(body),
      signal: controller.signal,
    })

    if (!response.ok) {
      const payload = await response.json().catch(() => ({}))
      const message =
        payload.error ||
        payload.message ||
        (response.status === 401
          ? 'Tu sesión expiró o no iniciaste sesión.'
          : response.status === 404
            ? 'No encontramos el recurso solicitado.'
            : `Error del servidor (${response.status})`)

      const kind =
        response.status === 401 || response.status === 403
          ? 'unauthorized'
          : response.status === 404
            ? 'not_found'
            : 'server'

      throw new ApiError(message, { kind, status: response.status })
    }

    if (response.status === 204) return null
    const data = await response.json().catch(() => null)
    return data && data.data !== undefined ? data.data : data
  } catch (err) {
    if (err instanceof ApiError) throw err
    if (err?.name === 'AbortError') {
      throw new ApiError(
        'La conexión tardó demasiado. Verificá que la API esté respondiendo e intentá de nuevo.',
        { kind: 'timeout', cause: err }
      )
    }
    throw new ApiError(
      'No se pudo conectar con el servidor. Revisá tu conexión o que el backend esté activo.',
      { kind: 'network', cause: err }
    )
  } finally {
    clearTimeout(timer)
  }
}

// ============================================
// NORMALIZADORES
// ============================================

export function resolvePosterUrl(raw) {
  if (!raw) return ''
  if (raw.poster_url) {
    return raw.poster_url.startsWith('http') ? raw.poster_url : `${BACKEND_ORIGIN}${raw.poster_url}`
  }
  if (raw.poster_path) {
    return raw.poster_path.startsWith('http')
      ? raw.poster_path
      : `https://image.tmdb.org/t/p/w500${raw.poster_path}`
  }
  if (raw.backdrop_url) {
    return raw.backdrop_url.startsWith('http') ? raw.backdrop_url : `${BACKEND_ORIGIN}${raw.backdrop_url}`
  }
  return ''
}

export function resolveAvatarUrl(avatarUrl) {
  if (!avatarUrl) return ''
  return avatarUrl.startsWith('http') ? avatarUrl : `${BACKEND_ORIGIN}${avatarUrl}`
}

export function formatDuration(minutes) {
  if (!minutes || Number.isNaN(Number(minutes))) return ''
  const total = Number(minutes)
  const h = Math.floor(total / 60)
  const m = total % 60
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

export function normalizeMovie(raw) {
  if (!raw) return null
  const movieObj = raw.movie || raw
  const year =
    movieObj.release_year ||
    raw.release_year ||
    (movieObj.release_date ? new Date(movieObj.release_date).getFullYear() : null) ||
    raw.year ||
    null

  const genresRaw = movieObj.genres || raw.genres || []
  const genres = Array.isArray(genresRaw)
    ? genresRaw.map((g) => (typeof g === 'string' ? g : g?.name)).filter(Boolean)
    : typeof genresRaw === 'string' && genresRaw.trim()
      ? [genresRaw.trim()]
      : []

  const rawStatus = (raw.status || '').toString().toLowerCase()
  const status =
    rawStatus === 'watched' || rawStatus === 'vista' || raw.watched === true || Boolean(raw.rating || raw.score)
      ? 'watched'
      : 'watchlist'

  const userRatingRaw = raw.userRating ?? raw.rating ?? raw.score ?? null
  const userRating =
    userRatingRaw !== null && userRatingRaw !== undefined && userRatingRaw !== ''
      ? Number(userRatingRaw)
      : null

  const avgRatingRaw = movieObj.avgRating ?? movieObj.vote_average ?? null
  const avgRating =
    avgRatingRaw !== null && avgRatingRaw !== undefined && Number(avgRatingRaw) > 0
      ? Number(avgRatingRaw)
      : null

  return {
    id: movieObj.id ?? raw.movieId ?? raw.id,
    entryId: raw.entryId ?? raw.id,
    title: movieObj.title || raw.title || 'Sin título',
    year: year ? String(year) : '',
    genres,
    duration: formatDuration(movieObj.duration_min ?? movieObj.runtime ?? raw.duration_min),
    overview: movieObj.overview || movieObj.synopsis || raw.overview || '',
    director: movieObj.director || raw.director || '',
    posterUrl: resolvePosterUrl(movieObj) || resolvePosterUrl(raw),
    avgRating,
    reviewCount: movieObj.reviewCount ?? movieObj.vote_count ?? 0,
    status,
    rating: Number.isFinite(userRating) ? userRating : null,
    comment: raw.comment ?? raw.review ?? raw.note ?? raw.notes ?? '',
    updatedAt: raw.updated_at || raw.updatedAt || raw.watched_at || raw.created_at || raw.createdAt || null,
  }
}

export function normalizeReview(raw) {
  if (!raw) return null
  return {
    id: raw.id ?? Math.random().toString(36).slice(2),
    author: raw.user?.name || raw.author || raw.username || 'Anónimo',
    rating: raw.rating ?? raw.score ?? null,
    comment: raw.comment ?? raw.content ?? raw.review ?? '',
    createdAt: raw.created_at || raw.createdAt || null,
  }
}

// ============================================
// AUTH
// ============================================

export const auth = {
  register: (userData) => request('/auth/register', { method: 'POST', body: userData }),
  login: (credentials) => request('/auth/login', { method: 'POST', body: credentials }),
}

// ============================================
// USER
// ============================================

export const userApi = {
  getCurrent: () => request('/users/me'),
  update: (data) => request('/users/me', { method: 'PUT', body: data }),
  updateEmail: (data) => request('/users/me/email', { method: 'PUT', body: data }),
  updatePassword: (data) => request('/users/me/password', { method: 'PUT', body: data }),
  uploadAvatar: (file) => {
    const formData = new FormData()
    formData.append('avatar', file)
    return request('/users/me/avatar', { method: 'POST', body: formData })
  },
  deleteAccount: (currentPassword) =>
    request('/users/me', { method: 'DELETE', body: { currentPassword } }),
}

// ============================================
// MOVIES & PERSONAL LOG (VISTAS / POR VER)
// ============================================

export const moviesApi = {
  getTrending: async (limit = 6) => {
    const data = await request(`/movies/trending?limit=${limit}`)
    const list = Array.isArray(data) ? data : data?.items || data?.movies || []
    return list.map((item) => normalizeMovie({ ...item, status: 'watchlist' }))
  },

  search: async (query) => {
    const q = encodeURIComponent(query.trim())
    const data = await request(`/movies/search?q=${q}`)
    const list = Array.isArray(data) ? data : data?.results || data?.movies || []
    return list.map((item) => normalizeMovie(item))
  },

  getById: async (id) => {
    const data = await request(`/movies/${encodeURIComponent(id)}`)
    return normalizeMovie(data)
  },

  getReviews: async (id) => {
    const data = await request(`/movies/${encodeURIComponent(id)}/reviews`)
    const list = Array.isArray(data) ? data : data?.reviews || []
    return list.map(normalizeReview).filter(Boolean)
  },

  createMovie: async (payload) => {
    const data = await request('/movies', { method: 'POST', body: payload })
    return normalizeMovie(data)
  },
}

export const libraryApi = {
  getWatchlist: async () => {
    const data = await request('/users/watchlist')
    const list = Array.isArray(data) ? data : data?.items || data?.watchlist || []
    return list.map(normalizeMovie).filter(Boolean)
  },

  saveEntry: async ({ movieId, title, year, director, status, rating, comment }) => {
    const body = {
      ...(movieId ? { movieId } : { title, release_year: year ? Number(year) : undefined, director }),
      status, // 'watched' | 'watchlist'
      rating: status === 'watched' && rating ? Number(rating) : null,
      comment: comment?.trim() || '',
    }
    const data = await request('/users/watchlist', { method: 'POST', body })
    return normalizeMovie(data || { ...body, id: movieId })
  },

  updateEntry: async (movieId, { status, rating, comment }) => {
    const body = {
      status,
      rating: status === 'watched' && rating ? Number(rating) : null,
      comment: comment?.trim() || '',
    }
    const data = await request(`/users/watchlist/${encodeURIComponent(movieId)}`, {
      method: 'PUT',
      body,
    })
    return normalizeMovie(data || { id: movieId, ...body })
  },

  removeEntry: (movieId) =>
    request(`/users/watchlist/${encodeURIComponent(movieId)}`, { method: 'DELETE' }),
}