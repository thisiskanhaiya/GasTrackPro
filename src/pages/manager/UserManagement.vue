<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold text-gray-900">User Management</h2>
        <p class="text-sm text-gray-500">Create and manage worker accounts</p>
      </div>
      <button @click="openCreate" class="btn-primary flex items-center gap-2 text-sm">
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        Add Worker
      </button>
    </div>

    <!-- Search -->
    <SearchBar v-model="query" placeholder="Search workers…" />

    <!-- Workers grid -->
    <div v-if="!filtered.length" class="text-center py-16 text-gray-400 text-sm">
      No workers found.
    </div>
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div
        v-for="worker in filtered"
        :key="worker.id"
        class="card p-5 flex flex-col gap-4"
      >
        <!-- Avatar + info -->
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
            {{ worker.avatar }}
          </div>
          <div class="flex-1 min-w-0">
            <p class="font-semibold text-gray-900 truncate">{{ worker.name }}</p>
            <p class="text-xs text-gray-500 font-mono">{{ worker.employeeId }}</p>
            <p class="text-xs text-gray-400 truncate">{{ worker.zone }}</p>
          </div>
          <span :class="worker.status === 'active' ? 'badge-green' : 'badge-yellow'" class="badge flex-shrink-0">
            {{ worker.status }}
          </span>
        </div>

        <!-- Details -->
        <div class="space-y-1 text-xs text-gray-500">
          <div class="flex items-center gap-2">
            <svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
            {{ worker.mobile || '—' }}
          </div>
          <div class="flex items-center gap-2">
            <svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
            <span class="truncate">{{ worker.email || '—' }}</span>
          </div>
          <div class="flex items-center gap-2">
            <svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
            Joined {{ worker.joinDate }}
          </div>
        </div>

        <!-- Actions -->
        <div class="flex gap-2 pt-1 border-t border-gray-100">
          <RouterLink
            :to="`/manager/workers/${worker.id}`"
            class="flex-1 text-center text-xs font-semibold py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
          >
            View Details
          </RouterLink>
          <button
            @click="showCredentials(worker)"
            class="flex-1 text-center text-xs font-semibold py-1.5 rounded-lg bg-gray-50 text-gray-600 hover:bg-gray-100 transition-colors"
          >
            Credentials
          </button>
        </div>
      </div>
    </div>

    <!-- Create Worker Modal -->
    <AppModal v-model="showCreate" title="Add New Worker">
      <form @submit.prevent="handleCreate" class="space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="sm:col-span-2">
            <label class="block text-sm font-medium text-gray-700 mb-1">Full Name <span class="text-red-500">*</span></label>
            <input v-model="form.name" type="text" class="input-field" placeholder="e.g. Ravi Kumar" required />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Employee ID <span class="text-red-500">*</span></label>
            <input v-model="form.employeeId" type="text" class="input-field font-mono" placeholder="e.g. EMP010" required />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Password <span class="text-red-500">*</span></label>
            <div class="relative">
              <input
                v-model="form.password"
                :type="showPwd ? 'text' : 'password'"
                class="input-field pr-10"
                placeholder="Set password"
                required
                minlength="6"
              />
              <button type="button" @click="showPwd = !showPwd" class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <svg v-if="!showPwd" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                <svg v-else class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/></svg>
              </button>
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Mobile</label>
            <input v-model="form.mobile" type="tel" class="input-field" placeholder="10-digit number" maxlength="10" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input v-model="form.email" type="email" class="input-field" placeholder="worker@gastrack.in" />
          </div>
          <div class="sm:col-span-2">
            <label class="block text-sm font-medium text-gray-700 mb-1">Zone</label>
            <input v-model="form.zone" type="text" class="input-field" placeholder="e.g. Zone A Central" />
          </div>
        </div>

        <div v-if="formError" class="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
          {{ formError }}
        </div>

        <div class="flex gap-3 pt-2">
          <button type="button" @click="showCreate = false" class="btn-secondary flex-1">Cancel</button>
          <button type="submit" class="btn-primary flex-1">Create Worker</button>
        </div>
      </form>
    </AppModal>

    <!-- Credentials Modal -->
    <AppModal v-model="showCreds" title="Worker Credentials">
      <div v-if="selectedWorker" class="space-y-4">
        <div class="flex items-center gap-3 p-4 bg-blue-50 rounded-xl">
          <div class="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-lg">
            {{ selectedWorker.avatar }}
          </div>
          <div>
            <p class="font-semibold text-gray-900">{{ selectedWorker.name }}</p>
            <p class="text-sm text-gray-500">{{ selectedWorker.zone }}</p>
          </div>
        </div>
        <div class="space-y-3">
          <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span class="text-sm text-gray-600 font-medium">Employee ID</span>
            <span class="font-mono font-semibold text-gray-900">{{ selectedWorker.employeeId }}</span>
          </div>
          <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span class="text-sm text-gray-600 font-medium">Password</span>
            <div class="flex items-center gap-2">
              <span class="font-mono font-semibold text-gray-900">
                {{ showCredsPassword ? getWorkerPassword(selectedWorker.id) : '••••••••' }}
              </span>
              <button @click="showCredsPassword = !showCredsPassword" class="text-gray-400 hover:text-gray-600">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path v-if="!showCredsPassword" stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                  <path v-else stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/>
                </svg>
              </button>
            </div>
          </div>
          <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span class="text-sm text-gray-600 font-medium">Role</span>
            <span class="badge-blue badge">Worker</span>
          </div>
        </div>
        <p class="text-xs text-gray-400 text-center">Share these credentials securely with the worker.</p>
      </div>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useWorkerStore } from '@/stores/workerStore'
import SearchBar from '@/components/common/SearchBar.vue'
import AppModal from '@/components/common/AppModal.vue'

const workerStore = useWorkerStore()

const query = ref('')
const showCreate = ref(false)
const showCreds = ref(false)
const showPwd = ref(false)
const showCredsPassword = ref(false)
const selectedWorker = ref(null)
const formError = ref('')

const form = ref({ name: '', employeeId: '', password: '', mobile: '', email: '', zone: '' })

const filtered = computed(() => {
  const q = query.value.toLowerCase().trim()
  return workerStore.workerList.filter(w =>
    !q || w.name.toLowerCase().includes(q) || w.employeeId.toLowerCase().includes(q) || w.zone.toLowerCase().includes(q)
  )
})

function openCreate() {
  form.value = { name: '', employeeId: '', password: '', mobile: '', email: '', zone: '' }
  formError.value = ''
  showPwd.value = false
  showCreate.value = true
}

function handleCreate() {
  formError.value = ''
  const result = workerStore.createWorker(form.value)
  if (!result.success) {
    formError.value = result.error
    return
  }
  showCreate.value = false
}

function showCredentials(worker) {
  selectedWorker.value = worker
  showCredsPassword.value = false
  showCreds.value = true
}

function getWorkerPassword(id) {
  try {
    const raw = localStorage.getItem('gt_workers')
    const all = raw ? JSON.parse(raw) : []
    return all.find(w => w.id === id)?.password || '—'
  } catch { return '—' }
}
</script>
