<template>
  <div class="p-4 max-w-lg mx-auto space-y-4">
    <!-- Back button -->
    <button @click="router.back()" class="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium">
      <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
      </svg>
      Back
    </button>

    <div v-if="!site" class="text-center py-16 text-gray-400">Site not found.</div>

    <!-- Completed view -->
    <template v-else-if="site.status === 'completed'">
      <div class="card p-5 space-y-4">
        <div class="flex items-start justify-between gap-3">
          <div>
            <h2 class="text-lg font-bold text-gray-900">{{ site.siteName }}</h2>
            <p class="text-sm text-gray-500">{{ site.siteCode }}</p>
          </div>
          <span class="badge-green badge">Completed</span>
        </div>

        <!-- Time details -->
        <div class="grid grid-cols-3 gap-2">
          <div class="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
            <p class="text-xs text-green-600 font-medium mb-1">Start</p>
            <p class="text-xs font-bold text-green-800">{{ formatTime(site.startTime) }}</p>
            <p class="text-xs text-green-600">{{ formatDate(site.startTime) }}</p>
          </div>
          <div class="bg-red-50 border border-red-200 rounded-lg p-3 text-center">
            <p class="text-xs text-red-600 font-medium mb-1">End</p>
            <p class="text-xs font-bold text-red-800">{{ formatTime(site.endTime) }}</p>
            <p class="text-xs text-red-600">{{ formatDate(site.endTime) }}</p>
          </div>
          <div class="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
            <p class="text-xs text-blue-600 font-medium mb-1">Duration</p>
            <p class="text-sm font-bold text-blue-800">{{ calcDuration(site.startTime, site.endTime) }}</p>
          </div>
        </div>

        <!-- Materials -->
        <div v-if="site.materials?.length">
          <p class="text-sm font-semibold text-gray-700 mb-2">Materials Used</p>
          <div class="border border-gray-200 rounded-lg overflow-hidden">
            <table class="w-full text-sm">
              <thead>
                <tr class="bg-gray-50 border-b border-gray-200">
                  <th class="text-left px-3 py-2 font-semibold text-gray-600">Material</th>
                  <th class="text-right px-3 py-2 font-semibold text-gray-600">Qty</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(m, i) in site.materials" :key="i" class="border-b border-gray-100 last:border-0">
                  <td class="px-3 py-2 text-gray-800">{{ m.name }}</td>
                  <td class="px-3 py-2 text-right font-semibold text-gray-700">{{ m.quantity }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Description -->
        <div v-if="site.description">
          <p class="text-sm font-semibold text-gray-700 mb-2">Work Description</p>
          <p class="text-sm text-gray-600 bg-gray-50 rounded-lg p-3 leading-relaxed">{{ site.description }}</p>
        </div>

        <!-- Photos -->
        <div v-if="site.photos?.length">
          <p class="text-sm font-semibold text-gray-700 mb-2">Photos <span class="badge-blue badge ml-1">{{ site.photos.length }}</span></p>
          <div :class="site.photos.length === 1 ? 'grid grid-cols-1 gap-2' : 'grid grid-cols-2 gap-2'">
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
              <span class="absolute bottom-1 right-1 bg-black/50 text-white text-xs px-1.5 py-0.5 rounded">{{ idx+1 }}/{{ site.photos.length }}</span>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- In-progress / Close Work form -->
    <template v-else>
      <div class="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
        <div class="flex items-center gap-2">
          <span class="w-2 h-2 rounded-full bg-yellow-400 pulse-dot"></span>
          <p class="text-sm font-semibold text-yellow-800">Work in progress since {{ formatDateTime(site.startTime) }}</p>
        </div>
      </div>

      <div class="card p-5">
        <h2 class="text-lg font-bold text-gray-900 mb-0.5">{{ site.siteName }}</h2>
        <p class="text-sm text-gray-500 mb-5">{{ site.siteCode }}</p>

        <!-- Materials section -->
        <div class="mb-5">
          <div class="flex items-center justify-between mb-3">
            <p class="text-sm font-semibold text-gray-700">Materials Used <span class="text-red-500">*</span></p>
            <button type="button" @click="addMaterial" class="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1">
              <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Add Material
            </button>
          </div>

          <div v-if="!materials.length" class="text-center py-4 border-2 border-dashed border-gray-200 rounded-lg text-gray-400 text-sm">
            Add at least one material to close the work
          </div>

          <div v-else class="border border-gray-200 rounded-lg overflow-hidden">
            <table class="w-full text-sm">
              <thead>
                <tr class="bg-gray-50 border-b border-gray-200">
                  <th class="text-left px-3 py-2 font-semibold text-gray-600">Material Name</th>
                  <th class="text-left px-3 py-2 font-semibold text-gray-600 w-20">Qty</th>
                  <th class="w-10"></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(m, i) in materials" :key="i" class="border-b border-gray-100 last:border-0">
                  <td class="px-2 py-1.5">
                    <input v-model="m.name" type="text" class="input-field py-1 text-sm" placeholder="e.g. GI Pipe 2&quot;" />
                  </td>
                  <td class="px-2 py-1.5">
                    <input v-model.number="m.quantity" type="number" min="1" class="input-field py-1 text-sm w-full" placeholder="1" />
                  </td>
                  <td class="px-2 py-1.5 text-center">
                    <button @click="removeMaterial(i)" class="text-red-400 hover:text-red-600 transition-colors">
                      <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Description -->
        <div class="mb-5">
          <label class="block text-sm font-semibold text-gray-700 mb-2">Work Description</label>
          <textarea v-model="description" rows="4" class="input-field resize-none" placeholder="Describe the work performed…"></textarea>
        </div>

        <!-- Photos -->
        <div class="mb-5">
          <p class="text-sm font-semibold text-gray-700 mb-3">Photos</p>

          <!-- Drop zone -->
          <div
            class="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all"
            @click="triggerFileInput"
            @dragover.prevent
            @drop.prevent="handleDrop"
          >
            <svg class="w-8 h-8 text-gray-400 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p class="text-sm text-gray-500">Drop photos here or <span class="text-blue-600 font-medium">Add Photo</span></p>
            <input ref="fileInput" type="file" accept="image/*" multiple class="hidden" @change="handleFileChange" />
          </div>

          <!-- Thumbnails -->
          <div v-if="photos.length" class="grid grid-cols-3 gap-2 mt-3">
            <div
              v-for="(photo, idx) in photos"
              :key="idx"
              class="relative rounded-lg overflow-hidden aspect-square bg-gray-100"
            >
              <img :src="photo" class="w-full h-full object-cover" />
              <button
                @click="removePhoto(idx)"
                class="absolute top-1 right-1 w-5 h-5 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center transition-colors"
              >
                <svg class="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <!-- End time auto-capture info -->
        <div class="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-5">
          <div class="flex items-center gap-2 mb-1">
            <svg class="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p class="text-sm font-semibold text-blue-800">End Time — Auto Captured on Submit</p>
          </div>
          <p class="text-xl font-bold text-blue-700 font-mono">{{ clock }}</p>
        </div>

        <div v-if="formError" class="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 mb-4">
          {{ formError }}
        </div>

        <button @click="handleClose" class="btn-danger w-full py-3 text-base">
          <span class="flex items-center justify-center gap-2">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            Close Work
          </span>
        </button>
      </div>
    </template>

    <!-- Photo modal -->
    <AppModal v-model="showModal" :title="`Photo ${modalIdx + 1} / ${site?.photos?.length}`">
      <img :src="site?.photos?.[modalIdx]" class="w-full rounded-lg" />
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSiteWorkStore } from '@/stores/siteWorkStore'
import AppModal from '@/components/common/AppModal.vue'
import { calcDuration, formatDateTime, formatTime, formatDate } from '@/utils/time'

const route = useRoute()
const router = useRouter()
const siteStore = useSiteWorkStore()

const site = computed(() => siteStore.getSiteById(route.params.id))

// Close work form state
const materials = ref([])
const description = ref('')
const photos = ref([])
const formError = ref('')
const fileInput = ref(null)
const clock = ref('')

// Modal state
const showModal = ref(false)
const modalIdx = ref(0)

function openModal(idx) { modalIdx.value = idx; showModal.value = true }

function tick() {
  clock.value = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
}
let timer
onMounted(() => { tick(); timer = setInterval(tick, 1000) })
onUnmounted(() => clearInterval(timer))

function addMaterial() { materials.value.push({ name: '', quantity: 1 }) }
function removeMaterial(i) { materials.value.splice(i, 1) }
function removePhoto(i) { photos.value.splice(i, 1) }

function triggerFileInput() { fileInput.value?.click() }

function readFile(file) {
  return new Promise(resolve => {
    const reader = new FileReader()
    reader.onload = e => resolve(e.target.result)
    reader.readAsDataURL(file)
  })
}

async function handleFileChange(e) {
  const files = Array.from(e.target.files)
  const results = await Promise.all(files.map(readFile))
  photos.value.push(...results)
  e.target.value = ''
}

async function handleDrop(e) {
  const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'))
  const results = await Promise.all(files.map(readFile))
  photos.value.push(...results)
}

function handleClose() {
  formError.value = ''
  if (!materials.value.length) { formError.value = 'Please add at least one material.'; return }
  if (materials.value.some(m => !m.name.trim())) { formError.value = 'All materials must have a name.'; return }

  siteStore.closeSite(site.value.id, {
    materials: materials.value.map(m => ({ name: m.name.trim(), quantity: Number(m.quantity) || 1 })),
    description: description.value.trim(),
    photos: photos.value
  })
  router.push('/worker/work-details')
}
</script>
