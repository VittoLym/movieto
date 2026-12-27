import { ref } from 'vue'

const toasts = ref([])
let nextId = 1

export function useToast() {
  const show = (message, { tone = 'default', duration = 3500 } = {}) => {
    const id = nextId++
    toasts.value.push({ id, message, tone })
    if (duration > 0) {
      setTimeout(() => dismiss(id), duration)
    }
    return id
  }

  const dismiss = (id) => {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  return { toasts, show, dismiss }
}
