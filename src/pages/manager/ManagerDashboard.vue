<template>
  <div>
    <!-- Pass search bar to layout slot -->
    <template v-if="false"><!-- slot filled via layout -->
    </template>

    <div class="space-y-6">
      <!-- Top bar: tabs + search -->
      <div class="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div class="flex gap-2 bg-gray-100 rounded-xl p-1">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            @click="activeTab = tab.key"
            :class="['tab-btn', activeTab === tab.key ? 'active' : '']"
          >{{ tab.label }}</button>
        </div>
        <div class="flex-1 w-full sm:w-auto">
          <SearchBar v-model="query" placeholder="Search sites or workers…" />
        </div>
      </div>

      <!-- SITES TAB -->
      <Transition name="tab" mode="out-in">
        <div v-if="activeTab === 'sites'" key="sites" class="space-y-8">
          <!-- Active sites -->
          <div>
            <div class="flex items-center gap-2 mb-4">
              <span class="w-2.5 h-2.5 rounded-full bg-yellow-400 pulse-dot"></span>
              <h3 class="font-semibold text-gray-900">Active Sites</h3>
              <span class="badge-yellow badge">{{ filteredActive.length }}</span>
            </div>
            <div v-if="!filteredActive.length" class="text-sm text-gray-400 py-4">No active sites found.</div>
            <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <RouterLink
                v-for="site in filteredActive"
                :key="site.id"
                :to="`/manager/sites/${site.id}`"
                class="card p-4 hover:shadow-md hover:border-yellow-200 transition-all duration-150 block"
              >
                <div class="flex items-start justify-between gap-2 mb-3">
                  <div class="flex-1 min-w-0">
                    <p class="font-semibold text-gray-900 truncate">{{ site.siteName }}</p>
                    <p class="text-xs text-gray-500">{{ site.siteCode }}</p>
                  </div>
                  <span class="badge-yellow badge flex-shrink-0">Active</span>
                </div>
                <div class="flex items-center gap-2">
                  <div class="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {{ workerFor(site)?.avatar }}
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium text-gray-700 truncate">{{ workerFor(site)?.name }}</p>
                    <p class="text-xs text-gray-400">Started {{ formatDateTime(site.startTime) }}</p>
                  </div>
                </div>
              </RouterLink>
            </div>
          </div>

          <!-- Completed sites -->
          <div>
            <div class="flex items-center gap-2 mb-4">
              <svg class="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
              </svg>
              <h3 class="font-semibold text-gray-900">Completed Sites</h3>
              <span class="badge-green badge">{{ filteredCompleted.length }}</span>
            </div>
            <div v-if="!filteredCompleted.length" class="text-sm text-gray-400 py-4">No completed sites found.</div>

            <!-- Desktop table -->
            <div class="hidden md:block card overflow-hidden">
              <table class="w-full text-sm">
                <thead>
                  <tr class="bg-gray-50 border-b border-gray-200">
                    <th class="text-left px-4 py-3 font-semibold text-gray-600">Site</th>
                    <th class="text-left px-4 py-3 font-semibold text-gray-600">Worker</th>
                    <th class="text-left px-4 py-3 font-semibold text-gray-600">Started</th>
                    <th class="text-left px-4 py-3 font-semibold text-gray-600">Ended</th>
                    <th class="text-left px-4 py-3 font-semibold text-gray-600">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="site in filteredCompleted"
                    :key="site.id"
                    @click="router.push(`/manager/sites/${site.id}`)"
                    class="border-b border-gray-100 last:border-0 cursor-pointer hover:bg-gray-50 transition-colors"
                  >
                    <td class="px-4 py-3">
                      <p class="font-medium text-gray-900">{{ site.siteName }}</p>
                      <p class="text-xs text-gray-400">{{ site.siteCode }}</p>
                    </td>
                    <td class="px-4 py-3">
                      <div class="flex items-center gap-2">
                        <div class="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">{{ workerFor(site)?.avatar }}</div>
                        <span class="text-gray-700">{{ workerFor(site)?.name }}</span>
                      </div>
                    </td>
                    <td class="px-4 py-3 text-gray-600 whitespace-nowrap">{{ formatDateTime(site.startTime) }}</td>
                    <td class="px-4 py-3 text-gray-600 whitespace-nowrap">{{ formatDateTime(site.endTime) }}</td>
                    <td class="px-4 py-3"><span class="badge-blue badge">{{ calcDuration(site.startTime, site.endTime) }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Mobile cards -->
            <div class="md:hidden space-y-3">
              <RouterLink
                v-for="site in filteredCompleted"
                :key="site.id"
                :to="`/manager/sites/${site.id}`"
                class="card p-4 block hover:shadow-md hover:border-green-200 transition-all"
              >
                <div class="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <p class="font-medium text-gray-900">{{ site.siteName }}</p>
                    <p class="text-xs text-gray-400">{{ site.siteCode }}</p>
                  </div>
                  <span class="badge-blue badge">{{ calcDuration(site.startTime, site.endTime) }}</span>
                </div>
                <div class="flex items-center gap-2">
                  <div class="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">{{ workerFor(site)?.avatar }}</div>
                  <p class="text-sm text-gray-600">{{ workerFor(site)?.name }}</p>
                </div>
                <p class="text-xs text-gray-400 mt-1">{{ formatDateRange(site.startTime, site.endTime) }}</p>
              </RouterLink>
            </div>
          </div>
        </div>

        <!-- WORKERS TAB -->
        <div v-else key="workers" class="space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <RouterLink
              v-for="worker in filteredWorkers"
              :key="worker.id"
              :to="`/manager/workers/${worker.id}`"
              class="card p-5 hover:shadow-md hover:border-blue-200 transition-all duration-150 block"
            >
              <div class="flex items-center gap-3 mb-4">
                <div class="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                  {{ worker.avatar }}
                </div>
                <div class="flex-1 min-w-0">
                  <p class="font-semibold text-gray-900 truncate">{{ worker.name }}</p>
                  <p class="text-xs text-gray-500 font-mono">{{ worker.employeeId }}</p>
                  <p class="text-xs text-gray-400 truncate">{{ worker.zone }}</p>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-2">
                <div class="bg-gray-50 rounded-lg p-2 text-center">
                  <p class="text-lg font-bold text-gray-800">{{ workerSiteCount(worker.id) }}</p>
                  <p class="text-xs text-gray-500">Total Sites</p>
                </div>
                <div class="bg-yellow-50 rounded-lg p-2 text-center">
                  <p class="text-lg font-bold text-yellow-600">{{ workerInProgressCount(worker.id) }}</p>
                  <p class="text-xs text-yellow-600">In Progress</p>
                </div>
              </div>
            </RouterLink>
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useSiteWorkStore } from '@/stores/siteWorkStore'
import { useWorkerStore } from '@/stores/workerStore'
import SearchBar from '@/components/common/SearchBar.vue'
import { calcDuration, formatDateTime, formatDateRange } from '@/utils/time'

const router = useRouter()
const siteStore = useSiteWorkStore()
const workerStore = useWorkerStore()

const activeTab = ref('sites')
const query = ref('')
const tabs = [{ key: 'sites', label: 'Sites' }, { key: 'workers', label: 'Workers' }]

const q = computed(() => query.value.toLowerCase().trim())

const filteredActive = computed(() =>
  siteStore.inProgressSites.filter(s =>
    !q.value || s.siteName.toLowerCase().includes(q.value) || s.siteCode.toLowerCase().includes(q.value) || workerFor(s)?.name.toLowerCase().includes(q.value)
  )
)

const filteredCompleted = computed(() =>
  siteStore.completedSites.filter(s =>
    !q.value || s.siteName.toLowerCase().includes(q.value) || s.siteCode.toLowerCase().includes(q.value) || workerFor(s)?.name.toLowerCase().includes(q.value)
  )
)

const filteredWorkers = computed(() =>
  workerStore.workerList.filter(w =>
    !q.value || w.name.toLowerCase().includes(q.value) || w.employeeId.toLowerCase().includes(q.value) || w.zone.toLowerCase().includes(q.value)
  )
)

function workerFor(site) { return workerStore.getWorkerById(site.workerId) }

function workerSiteCount(wId) { return siteStore.getSitesByWorker(wId).length }
function workerInProgressCount(wId) { return siteStore.getInProgressByWorker(wId).length }
</script>
