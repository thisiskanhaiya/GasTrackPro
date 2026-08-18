<template>
  <div class="space-y-6">
    <button @click="router.back()" class="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium">
      <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
      </svg>
      Back to Overview
    </button>

    <div v-if="!worker" class="text-center py-16 text-gray-400">Worker not found.</div>

    <template v-else>
      <!-- Profile header -->
      <div class="card p-6 flex items-center gap-5">
        <div class="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
          {{ worker.avatar }}
        </div>
        <div>
          <h2 class="text-xl font-bold text-gray-900">{{ worker.name }}</h2>
          <p class="text-sm text-gray-500 font-mono">{{ worker.employeeId }}</p>
          <p class="text-sm text-gray-400">{{ worker.zone }}</p>
        </div>
      </div>

      <!-- Stat cards -->
      <div class="grid grid-cols-3 gap-4">
        <StatsCard label="Total Sites" :value="allSites.length" />
        <StatsCard label="In Progress" :value="inProgress.length" color="yellow" />
        <StatsCard label="Completed" :value="completed.length" color="green" />
      </div>

      <!-- Sites list -->
      <div class="card overflow-hidden">
        <div class="px-5 py-4 border-b border-gray-100">
          <h3 class="font-semibold text-gray-900">All Sites</h3>
        </div>
        <div v-if="!allSites.length" class="text-center py-10 text-gray-400 text-sm">No sites assigned yet.</div>
        <div v-else class="divide-y divide-gray-100">
          <RouterLink
            v-for="site in allSites"
            :key="site.id"
            :to="`/manager/sites/${site.id}`"
            class="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition-colors"
          >
            <!-- Status icon -->
            <div class="flex-shrink-0">
              <span v-if="site.status === 'in-progress'" class="w-2.5 h-2.5 rounded-full bg-yellow-400 pulse-dot block"></span>
              <svg v-else class="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
              </svg>
            </div>

            <div class="flex-1 min-w-0">
              <p class="font-medium text-gray-900 truncate">{{ site.siteName }}</p>
              <p class="text-xs text-gray-400">
                {{ site.status === 'in-progress' ? 'Started ' + formatDateTime(site.startTime) : formatDateRange(site.startTime, site.endTime) }}
              </p>
            </div>

            <div class="flex items-center gap-2 flex-shrink-0">
              <span :class="site.status === 'in-progress' ? 'badge-yellow' : 'badge-green'" class="badge hidden sm:inline-flex">
                {{ site.status === 'in-progress' ? 'Active' : 'Done' }}
              </span>
              <svg class="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </RouterLink>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useWorkerStore } from '@/stores/workerStore'
import { useSiteWorkStore } from '@/stores/siteWorkStore'
import StatsCard from '@/components/common/StatsCard.vue'
import { formatDateTime, formatDateRange } from '@/utils/time'

const route = useRoute()
const router = useRouter()
const workerStore = useWorkerStore()
const siteStore = useSiteWorkStore()

const worker = computed(() => workerStore.getWorkerById(route.params.id))
const allSites = computed(() => worker.value ? siteStore.getSitesByWorker(worker.value.id) : [])
const inProgress = computed(() => allSites.value.filter(s => s.status === 'in-progress'))
const completed = computed(() => allSites.value.filter(s => s.status === 'completed'))
</script>
