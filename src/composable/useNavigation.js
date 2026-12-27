import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuth } from './useAuth'

export function useNavigation() {
  const route = useRoute()
  const { isAuthenticated } = useAuth()

  const navItems = computed(() => {
    const path = route.path
    const tab = route.query.tab || 'all'
    return [
      {
        name: 'all',
        label: 'Mi lista',
        to: '/',
        active: path === '/' && tab === 'all',
      },
      {
        name: 'watched',
        label: 'Vistas',
        to: { path: '/', query: { tab: 'watched' } },
        active: path === '/' && tab === 'watched',
      },
      {
        name: 'watchlist',
        label: 'Por ver',
        to: { path: '/', query: { tab: 'watchlist' } },
        active: path === '/' && tab === 'watchlist',
      },
      {
        name: 'account',
        label: isAuthenticated.value ? 'Cuenta' : 'Entrar',
        to: isAuthenticated.value ? '/account' : '/login',
        active: path === '/account' || path === '/login' || path === '/register',
      },
    ]
  })

  return { navItems }
}