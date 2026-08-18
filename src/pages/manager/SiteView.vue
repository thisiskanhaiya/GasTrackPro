<template>
  <div class="space-y-6">
    <button @click="router.back()" class="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium">
      <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
      </svg>
      Back
    </button>

    <div v-if="!site" class="text-center py-16 text-gray-400">Site not found.</div>

    <template v-else>
      <!-- Header -->
      <div class="card p-5">
        <div class="flex items-start justify-between gap-3">
          <div>
            <h2 class="text-xl font-bold text-gray-900">{{ site.siteName }}</h2>
            <p class="text-sm text-gray-500 font-mono">{{ site.siteCode }}</p>
          </div>
          <span :class="site.status === 'in-progress' ? 'badge-yellow' : 'badge-green'" class="badge flex-shrink-0">
            {{ site.status === 'in-progress' ? 'Active' : 'Completed' }}
          </span>
        </div>
      </div>

      <!-- Worker info -->
      <div v-if="worker" class="card p-5">
        <p class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Assigned Worker</p>
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
            {{ worker.avatar }}
          </div>
          <div>
            <RouterLink :to="`/manager/workers/${worker.id}`" class="font-semibold text-blue-600 hover:text-blue-700 hover:underline">{{ worker.name }}</RouterLink>
            <p class="text-xs text-gray-500 font-mono">{{ worker.employeeId }}</p>
            <p class="text-xs text-gray-400">{{ worker.zone }}</p>
          </div>
        </div>
      </div>

      <!-- Time details -->
      <div class="card p-5">
        <p class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Time Details</p>
        <div class="grid grid-cols-3 gap-3">
          <div class="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
            <p class="text-xs text-green-600 font-semibold mb-1">Start Time</p>
            <p class="text-sm font-bold text-green-800">{{ formatTime(site.startTime) }}</p>
            <p class="text-xs text-green-600 mt-0.5">{{ formatDate(site.startTime) }}</p>
          </div>
          <div :class="site.status === 'completed' ? 'bg-red-50 border-red-200' : 'bg-yellow-50 border-yellow-200'" class="border rounded-xl p-4 text-center">
            <p :class="site.status === 'completed' ? 'text-red-600' : 'text-yellow-600'" class="text-xs font-semibold mb-1">End Time</p>
            <template v-if="site.endTime">
              <p :class="site.status === 'completed' ? 'text-red-800' : 'text-yellow-800'" class="text-sm font-bold">{{ formatTime(site.endTime) }}</p>
              <p :class="site.status === 'completed' ? 'text-red-600' : 'text-yellow-600'" class="text-xs mt-0.5">{{ formatDate(site.endTime) }}</p>
            </template>
            <p v-else class="text-sm font-bold text-yellow-700">In Progress</p>
          </div>
          <div class="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
            <p class="text-xs text-blue-600 font-semibold mb-1">Duration</p>
            <p class="text-sm font-bold text-blue-800">{{ site.endTime ? calcDuration(site.startTime, site.endTime) : '—' }}</p>
          </div>
        </div>
      </div>

      <!-- Materials -->
      <div v-if="site.materials?.length" class="card overflow-hidden">
        <div class="px-5 py-4 border-b border-gray-100">
          <p class="font-semibold text-gray-900">Materials Used</p>
        </div>
        <table class="w-full text-sm">
          <thead>
            <tr class="bg-gray-50 border-b border-gray-200">
              <th class="w-10 px-4 py-3"></th>
              <th class="text-left px-4 py-3 font-semibold text-gray-600">Material Name</th>
              <th class="text-right px-4 py-3 font-semibold text-gray-600">Quantity</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(m, i) in site.materials" :key="i" class="border-b border-gray-100 last:border-0">
              <td class="px-4 py-3 text-center">
                <div class="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center mx-auto">
                  <svg class="w-3.5 h-3.5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
              </td>
              <td class="px-4 py-3 text-gray-800">{{ m.name }}</td>
              <td class="px-4 py-3 text-right font-semibold text-gray-700">{{ m.quantity }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Description -->
      <div v-if="site.description" class="card p-5">
        <p class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Work Description</p>
        <p class="text-sm text-gray-700 leading-relaxed">{{ site.description }}</p>
      </div>

      <!-- Photos -->
      <div v-if="site.photos?.length" class="card p-5">
        <div class="flex items-center gap-2 mb-4">
          <p class="font-semibold text-gray-900">Photos</p>
          <span class="badge-blue badge">{{ site.photos.length }} photo{{ site.photos.length > 1 ? 's' : '' }}</span>
        </div>
        <div :class="site.photos.length === 1 ? 'grid grid-cols-1 gap-3' : 'grid grid-cols-2 gap-3'">
          <div
            v-for="(photo, idx) in site.photos"
            :key="idx"
            class="relative rounded-xl overflow-hidden cursor-pointer group aspect-video bg-gray-100"
            @click="openModal(idx)"
          >
            <img :src="photo" :alt="`Photo ${idx+1}`" class="w-full h-full object-cover" />
            <div class="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center">
              <svg class="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 105 11a6 6 0 0012 0z" />
              </svg>
            </div>
            <span class="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-0.5 rounded-full">{{ idx+1 }}/{{ site.photos.length }}</span>
          </div>
        </div>
      </div>
    </template>

    <!-- Photo modal -->
    <AppModal v-model="showModal" :title="`Photo ${modalIdx + 1} / ${site?.photos?.length}`">
      <img :src="site?.photos?.[modalIdx]" class="w-full rounded-lg" />
    </AppModal>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSiteWorkStore } from '@/stores/siteWorkStore'
import { useWorkerStore } from '@/stores/workerStore'
import AppModal from '@/components/common/AppModal.vue'
import { calcDuration, formatTime, formatDate, formatDateTime } from '@/utils/time'

const route = useRoute()
const router = useRouter()
const siteStore = useSiteWorkStore()
const workerStore = useWorkerStore()

const site = computed(() => siteStore.getSiteById(route.params.id))
const worker = computed(() => site.value ? workerStore.getWorkerById(site.value.workerId) : null)

const showModal = ref(false)
const modalIdx = ref(0)

function openModal(idx) { modalIdx.value = idx; showModal.value = true }
</script>
