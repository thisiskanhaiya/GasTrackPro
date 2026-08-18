<template>
  <div class="p-4 max-w-lg mx-auto space-y-5">
    <div>
      <h2 class="text-lg font-bold text-gray-900">Start New Site Work</h2>
      <p class="text-sm text-gray-500">Fill in the site details to begin tracking</p>
    </div>

    <form @submit.prevent="handleSubmit" class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Site Name <span class="text-red-500">*</span></label>
        <input v-model="form.siteName" type="text" class="input-field" placeholder="e.g. Shivaji Nagar Junction" required />
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Site Code <span class="text-red-500">*</span></label>
        <input v-model="form.siteCode" type="text" class="input-field" placeholder="e.g. SN-101" required />
      </div>

      <!-- Auto-captured start time -->
      <div class="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <div class="flex items-center gap-2 mb-1">
          <svg class="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p class="text-sm font-semibold text-blue-800">Start Time — Auto Captured</p>
        </div>
        <p class="text-xl font-bold text-blue-700 font-mono">{{ clock }}</p>
        <p class="text-xs text-blue-500 mt-0.5">{{ todayDate }}</p>
      </div>

      <div v-if="error" class="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
        {{ error }}
      </div>

      <button type="submit" class="btn-primary w-full py-3 text-base">
        <span class="flex items-center justify-center gap-2">
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path stroke-linecap="round" stroke-linejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Start Work
        </span>
      </button>
    </form>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useWorkerStore } from '@/stores/workerStore'
import { useSiteWorkStore } from '@/stores/siteWorkStore'

const auth = useAuthStore()
const workerStore = useWorkerStore()
const siteStore = useSiteWorkStore()
const router = useRouter()

const form = reactive({ siteName: '', siteCode: '' })
const error = ref('')
const clock = ref('')
const todayDate = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

function tick() {
  clock.value = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
}

let timer
onMounted(() => { tick(); timer = setInterval(tick, 1000) })
onUnmounted(() => clearInterval(timer))

const worker = computed(() => workerStore.getWorkerByEmployeeId(auth.currentUser?.employeeId))

function handleSubmit() {
  error.value = ''
  if (!worker.value) { error.value = 'Worker not found.'; return }
  if (!form.siteName.trim() || !form.siteCode.trim()) { error.value = 'Both fields are required.'; return }
  siteStore.createSite(worker.value.id, form.siteName.trim(), form.siteCode.trim())
  router.push('/worker/work-details')
}
</script>
