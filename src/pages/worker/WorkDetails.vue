<template>
  <div class="p-4 space-y-4">
    <h2 class="text-lg font-bold text-gray-900">Work Details</h2>

    <!-- Tabs -->
    <div class="flex gap-2 bg-gray-100 rounded-xl p-1">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        @click="activeTab = tab.key"
        :class="['flex-1 flex items-center justify-center gap-1.5 py-2 text-sm font-semibold rounded-lg transition-all duration-150', activeTab === tab.key ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700']"
      >
        {{ tab.label }}
        <span :class="['text-xs px-1.5 py-0.5 rounded-full font-bold', activeTab === tab.key ? 'bg-blue-100 text-blue-600' : 'bg-gray-200 text-gray-500']">
          {{ tab.key === 'progress' ? inProgress.length : completed.length }}
        </span>
      </button>
    </div>

    <!-- Tab content -->
    <Transition name="tab" mode="out-in">
      <!-- In Progress -->
      <div v-if="activeTab === 'progress'" key="progress" class="space-y-3">
        <div v-if="!inProgress.length" class="text-center py-12 text-gray-400">
          <svg class="w-12 h-12 mx-auto mb-3 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p class="text-sm">No sites in progress</p>
        </div>
        <div
          v-for="site in inProgress"
          :key="site.id"
          class="card p-4 hover:shadow-md hover:border-yellow-200 transition-all duration-150"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 mb-1">
                <span class="w-2 h-2 rounded-full bg-yellow-400 pulse-dot flex-shrink-0"></span>
                <p class="font-semibold text-gray-900 truncate">{{ site.siteName }}</p>
              </div>
              <p class="text-xs text-gray-500 mb-1">{{ site.siteCode }}</p>
              <p class="text-xs text-gray-400">Started {{ formatDateTime(site.startTime) }}</p>
            </div>
            <RouterLink :to="`/worker/site/${site.id}`" class="text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap flex-shrink-0">
              Close Work →
            </RouterLink>
          </div>
        </div>
      </div>

      <!-- Completed -->
      <div v-else key="completed" class="space-y-3">
        <div v-if="!completed.length" class="text-center py-12 text-gray-400">
          <svg class="w-12 h-12 mx-auto mb-3 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <p class="text-sm">No completed sites yet</p>
        </div>
        <RouterLink
          v-for="site in completed"
          :key="site.id"
          :to="`/worker/site/${site.id}`"
          class="card p-4 hover:shadow-md hover:border-green-200 transition-all duration-150 block"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 mb-1">
                <svg class="w-3.5 h-3.5 text-green-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                </svg>
                <p class="font-semibold text-gray-900 truncate">{{ site.siteName }}</p>
              </div>
              <p class="text-xs text-gray-500 mb-1">{{ site.siteCode }}</p>
              <p class="text-xs text-gray-400">{{ formatDateRange(site.startTime, site.endTime) }}</p>
            </div>
            <span class="badge-blue badge flex-shrink-0">{{ calcDuration(site.startTime, site.endTime) }}</span>
          </div>
        </RouterLink>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/authStore'
import { useWorkerStore } from '@/stores/workerStore'
import { useSiteWorkStore } from '@/stores/siteWorkStore'
import { calcDuration, formatDateTime, formatDateRange } from '@/utils/time'

const auth = useAuthStore()
const workerStore = useWorkerStore()
const siteStore = useSiteWorkStore()
const activeTab = ref('progress')

const tabs = [
  { key: 'progress', label: 'In Progress' },
  { key: 'completed', label: 'Completed' }
]

const worker = computed(() => workerStore.getWorkerByEmployeeId(auth.currentUser?.employeeId))
const inProgress = computed(() => worker.value ? siteStore.getInProgressByWorker(worker.value.id) : [])
const completed = computed(() => worker.value ? siteStore.getCompletedByWorker(worker.value.id) : [])
</script>
