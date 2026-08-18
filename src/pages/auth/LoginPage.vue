<template>
  <div class="w-full max-w-md">
    <!-- Header -->
    <div class="text-center mb-8">
      <div class="inline-flex items-center justify-center w-14 h-14 bg-blue-600 rounded-2xl mb-4 shadow-lg">
        <svg class="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z" />
        </svg>
      </div>
      <h1 class="text-2xl font-bold text-gray-900">GasTrack Pro</h1>
      <p class="text-sm text-gray-500 mt-1">Municipal Gas Maintenance System</p>
    </div>

    <div class="card p-6">
      <!-- Role tabs -->
      <div class="flex gap-2 bg-gray-100 rounded-xl p-1 mb-6">
        <button
          v-for="r in roles"
          :key="r.value"
          @click="selectedRole = r.value"
          :class="['flex-1 py-2 text-sm font-semibold rounded-lg transition-all duration-150', selectedRole === r.value ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700']"
        >
          {{ r.label }}
        </button>
      </div>

      <!-- Form -->
      <form @submit.prevent="handleLogin" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Employee ID</label>
          <input
            v-model="form.employeeId"
            type="text"
            class="input-field"
            placeholder="e.g. EMP001"
            autocomplete="username"
            required
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <div class="relative">
            <input
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              class="input-field pr-10"
              placeholder="Enter password"
              autocomplete="current-password"
              required
            />
            <button type="button" @click="showPassword = !showPassword" class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <svg v-if="!showPassword" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <svg v-else class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
              </svg>
            </button>
          </div>
        </div>

        <div v-if="error" class="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
          {{ error }}
        </div>

        <button type="submit" class="btn-primary w-full py-2.5">Sign In</button>
      </form>

      <!-- Demo credentials -->
      <div class="mt-6">
        <p class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Demo Credentials — click to auto-fill</p>
        <div class="overflow-x-auto rounded-lg border border-gray-200">
          <table class="w-full text-xs">
            <thead>
              <tr class="bg-gray-50 border-b border-gray-200">
                <th class="text-left px-3 py-2 font-semibold text-gray-600">Name</th>
                <th class="text-left px-3 py-2 font-semibold text-gray-600">ID</th>
                <th class="text-left px-3 py-2 font-semibold text-gray-600">Password</th>
                <th class="text-left px-3 py-2 font-semibold text-gray-600">Role</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="cred in demoCredentials"
                :key="cred.employeeId"
                @click="fillCredentials(cred)"
                class="border-b border-gray-100 last:border-0 cursor-pointer hover:bg-blue-50 transition-colors"
              >
                <td class="px-3 py-2 font-medium text-gray-800">{{ cred.name }}</td>
                <td class="px-3 py-2 text-gray-600 font-mono">{{ cred.employeeId }}</td>
                <td class="px-3 py-2 text-gray-600 font-mono">{{ cred.password }}</td>
                <td class="px-3 py-2">
                  <span :class="cred.role === 'manager' ? 'badge-blue' : 'badge-green'" class="badge capitalize">{{ cred.role }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

const auth = useAuthStore()
const router = useRouter()

const roles = [
  { label: 'Manager', value: 'manager' },
  { label: 'Worker', value: 'worker' }
]
const selectedRole = ref('worker')
const showPassword = ref(false)
const error = ref('')

const form = reactive({ employeeId: '', password: '' })

const demoCredentials = [
  { name: 'Operations Manager', employeeId: 'EMP000', password: 'manager123', role: 'manager' },
  { name: 'Rahul Patil', employeeId: 'EMP001', password: 'worker123', role: 'worker' },
  { name: 'Amit Sharma', employeeId: 'EMP002', password: 'worker123', role: 'worker' },
  { name: 'Suresh Jadhav', employeeId: 'EMP003', password: 'worker123', role: 'worker' }
]

function fillCredentials(cred) {
  form.employeeId = cred.employeeId
  form.password = cred.password
  selectedRole.value = cred.role
  error.value = ''
}

function handleLogin() {
  error.value = ''
  const ok = auth.login(form.employeeId, form.password, selectedRole.value)
  if (!ok) {
    error.value = 'Invalid credentials. Please check your Employee ID and password.'
    return
  }
  router.push(selectedRole.value === 'manager' ? '/manager/dashboard' : '/worker/dashboard')
}
</script>
