<template>
  <div class="min-h-screen bg-gray-50 flex flex-col pb-20">
    <!-- Fixed top header -->
    <header class="fixed top-0 left-0 right-0 z-20 bg-blue-600 text-white px-4 py-3 flex items-center justify-between shadow-md">
      <div class="flex items-center gap-3">
        <div class="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold">
          {{ auth.currentUser?.avatar }}
        </div>
        <div>
          <p class="text-sm font-semibold leading-tight">{{ auth.currentUser?.name }}</p>
          <p class="text-xs text-blue-200 leading-tight">{{ auth.currentUser?.zone }}</p>
        </div>
      </div>
      <div class="flex items-center gap-3">
        <span class="text-xs text-blue-200 font-mono hidden sm:block">{{ clock }}</span>
        <button @click="handleLogout" class="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors" title="Logout">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        </button>
      </div>
    </header>

    <!-- Page content -->
    <main class="flex-1 mt-16">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" :key="$route.path" />
        </Transition>
      </RouterView>
    </main>

    <!-- Fixed bottom nav -->
    <nav class="fixed bottom-0 left-0 right-0 z-20 bg-white border-t border-gray-200 flex items-center justify-around px-4 shadow-lg">
      <RouterLink to="/worker/dashboard" class="flex flex-col items-center py-2 px-4 text-xs font-medium transition-colors" :class="$route.path === '/worker/dashboard' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'">
        <svg class="w-6 h-6 mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
        Home
      </RouterLink>

      <!-- Raised create button -->
      <div class="relative -mt-5">
        <RouterLink to="/worker/create-site" class="w-14 h-14 rounded-full bg-blue-600 hover:bg-blue-700 flex items-center justify-center shadow-lg border-4 border-white transition-colors">
          <svg class="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </RouterLink>
      </div>

      <RouterLink to="/worker/work-details" class="flex flex-col items-center py-2 px-4 text-xs font-medium transition-colors" :class="$route.path.startsWith('/worker/work-details') || $route.path.startsWith('/worker/site') ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'">
        <svg class="w-6 h-6 mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
        Work Details
      </RouterLink>
    </nav>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

const auth = useAuthStore()
const router = useRouter()
const clock = ref('')

function formatClock() {
  clock.value = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}

let timer
onMounted(() => { formatClock(); timer = setInterval(formatClock, 1000) })
onUnmounted(() => clearInterval(timer))

function handleLogout() {
  auth.logout()
  router.push('/login')
}
</script>
