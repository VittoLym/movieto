import { ref } from 'vue'

const isOpen = ref(false)
const editingMovie = ref(null)
const savedVersion = ref(0)
const defaultStatus = ref('watched')

export function useLogModal() {
  const openModal = ({ movie = null, status = 'watched' } = {}) => {
    editingMovie.value = movie
    defaultStatus.value = movie?.status || status
    isOpen.value = true
  }

  const closeModal = () => {
    isOpen.value = false
    editingMovie.value = null
  }

  const notifySaved = () => {
    savedVersion.value++
  }

  return {
    isOpen,
    editingMovie,
    defaultStatus,
    savedVersion,
    openModal,
    closeModal,
    notifySaved,
  }
}
