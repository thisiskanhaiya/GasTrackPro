<template>
  <div class="p-4 space-y-4">
    <!-- Greeting -->
    <div class="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-5 text-white shadow-md">
      <p class="text-blue-100 text-sm">{{ greeting }},</p>
      <h2 class="text-xl font-bold mt-0.5">{{ auth.currentUser?.name }}</h2>
      <p class="text-blue-200 text-xs mt-1">{{ auth.currentUser?.zone }} · {{ todayDate }}</p>
    </div>

    <!-- Stat cards -->
    <div class="grid grid-cols-2 gap-3">
      <div class="card p-4 border-yellow-200 bg-yellow-50">
        <div class="flex items-center gap-2 mb-2">
          <span class="w-2 h-2 rounded-full bg-yellow-400 pulse-dot"></span>
          <p class="text-xs font-medium text-yellow-700">In Progress</p>
        </div>
        <p class="text-3xl font-bold text-yellow-600">{{ inProgress.length }}</p>
      </div>
      <div class="card p-4 border-green-200 bg-green-50">
        <div class="flex items-center gap-2 mb-2">
          <svg class="w-3 h-3 text-green-500" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
          </svg>
          <p class="text-xs font-medium text-green-700">Completed</p>
        </div>
        <p class="text-3xl font-bold text-green-600">{{ completed.length }}</p>
      </div>
    </div>

    <!-- In-progress alert -->
    <div v-if="inProgress.length" class="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
      <div class="flex items-center gap-2 mb-3">
        <span class="w-2 h-2 rounded-full bg-yellow-400 pulse-dot"></span>
        <p class="text-sm font-semibold text-yellow-800">Active Work in Progress</p>
      </div>
      <div class="space-y-2">
        <div v-for="site in inProgress" :key="site.id" class="flex items-center justify-between bg-white rounded-lg px-3 py-2.5 border border-yellow-100">
          <div>
            <p class="text-sm font-medium text-gray-800">{{ site.siteName }}</p>
            <p class="text-xs text-gray-500">{{ site.siteCode }} · Started {{ formatTime(site.startTime) }}</p>
          </div>
          <RouterLink :to="`/worker/site/${site.id}`" class="text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap ml-2">
            Close Work →
          </RouterLink>
        </div>
      </div>
    </div>

    <!-- Quick action cards -->
    <div class="grid grid-cols-2 gap-3">
      <RouterLink to="/worker/create-site" class="card p-4 hover:shadow-md hover:border-blue-200 transition-all duration-150 flex flex-col items-center text-center gap-3">
        <div class="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
          <svg class="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </div>
        <div>
          <p class="text-sm font-semibold text-gray-800">New Site</p>
          <p class="text-xs text-gray-500">Start new work</p>
        </div>
      </RouterLink>

      <RouterLink to="/worker/work-details" class="card p-4 hover:shadow-md hover:border-green-200 transition-all duration-150 flex flex-col items-center text-center gap-3">
        <div class="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
          <svg class="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <div>
          <p class="text-sm font-semibold text-gray-800">Work Details</p>
          <p class="text-xs text-gray-500">View all sites</p>
        </div>
      </RouterLink>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/authStore'
import { useWorkerStore } from '@/stores/workerStore'
import { useSiteWorkStore } from '@/stores/siteWorkStore'

const auth = useAuthStore()
const workerStore = useWorkerStore()
const siteStore = useSiteWorkStore()

const worker = computed(() => workerStore.getWorkerByEmployeeId(auth.currentUser?.employeeId))

const inProgress = computed(() => worker.value ? siteStore.getInProgressByWorker(worker.value.id) : [])
const completed = computed(() => worker.value ? siteStore.getCompletedByWorker(worker.value.id) : [])

const greeting = computed(() => {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
})

const todayDate = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}
</script>
