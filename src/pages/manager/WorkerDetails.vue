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

      <!-- Inventory section -->
      <div class="card overflow-hidden">
        <div class="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 class="font-semibold text-gray-900 flex items-center gap-2">
            <svg class="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/>
            </svg>
            Current Inventory
          </h3>
          <RouterLink to="/manager/assign-inventory" class="text-xs font-semibold text-blue-600 hover:text-blue-700">
            Assign Items →
          </RouterLink>
        </div>
        <div v-if="!workerInventory.length" class="text-center py-10 text-gray-400 text-sm">
          No inventory assigned to this worker yet.
        </div>
        <div v-else class="divide-y divide-gray-100">
          <div v-for="item in workerInventory" :key="item.productId" class="flex items-center gap-3 px-5 py-3">
            <div class="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
              <span class="text-xs font-bold text-blue-500">{{ item.category?.slice(0,2).toUpperCase() }}</span>
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-gray-900 truncate">{{ item.name }}</p>
              <p class="text-xs text-gray-400 font-mono">{{ item.sku }}</p>
            </div>
            <div class="flex items-center gap-2 flex-shrink-0">
              <span class="text-sm font-bold text-gray-900">{{ item.quantity }}</span>
              <span class="text-xs text-gray-400">{{ item.unit }}</span>
              <span :class="item.quantity > 5 ? 'badge-green' : item.quantity > 0 ? 'badge-yellow' : 'badge-red'" class="badge">
                {{ item.quantity > 5 ? 'Good' : item.quantity > 0 ? 'Low' : 'Empty' }}
              </span>
            </div>
          </div>
        </div>
        <div v-if="workerInventory.length" class="px-5 py-3 border-t border-gray-100 bg-gray-50 text-xs text-gray-500">
          {{ workerInventory.reduce((s, i) => s + i.quantity, 0) }} total units · {{ workerInventory.length }} product types
        </div>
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
import { useInventoryStore } from '@/stores/inventoryStore'
import StatsCard from '@/components/common/StatsCard.vue'
import { formatDateTime, formatDateRange } from '@/utils/time'

const route = useRoute()
const router = useRouter()
const workerStore = useWorkerStore()
const siteStore = useSiteWorkStore()
const inventoryStore = useInventoryStore()

const worker = computed(() => workerStore.getWorkerById(route.params.id))
const allSites = computed(() => worker.value ? siteStore.getSitesByWorker(worker.value.id) : [])
const inProgress = computed(() => allSites.value.filter(s => s.status === 'in-progress'))
const completed = computed(() => allSites.value.filter(s => s.status === 'completed'))
const workerInventory = computed(() => worker.value ? inventoryStore.getWorkerInventory(worker.value.id) : [])
</script>
