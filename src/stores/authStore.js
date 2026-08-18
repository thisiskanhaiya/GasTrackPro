import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authenticate } from '@/services/authService'

export const useAuthStore = defineStore('auth', () => {
  const currentUser = ref(JSON.parse(localStorage.getItem('gt_user') || 'null'))

  const isAuthenticated = computed(() => !!currentUser.value)

  function login(employeeId, password, role) {
    const user = authenticate(employeeId, password, role)
    if (!user) return false
    currentUser.value = user
    localStorage.setItem('gt_user', JSON.stringify(user))
    return true
  }

  function logout() {
    currentUser.value = null
    localStorage.removeItem('gt_user')
  }

  return { currentUser, isAuthenticated, login, logout }
})
